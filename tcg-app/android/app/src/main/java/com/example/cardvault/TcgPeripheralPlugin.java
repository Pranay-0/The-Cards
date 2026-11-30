package com.example.cardvault;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCharacteristic;
import android.bluetooth.BluetoothGattDescriptor;
import android.bluetooth.BluetoothGattServer;
import android.bluetooth.BluetoothGattServerCallback;
import android.bluetooth.BluetoothGattService;
import android.bluetooth.BluetoothManager;
import android.bluetooth.le.AdvertiseCallback;
import android.bluetooth.le.AdvertiseData;
import android.bluetooth.le.AdvertiseSettings;
import android.bluetooth.le.BluetoothLeAdvertiser;
import android.content.Context;
import android.os.Build;
import android.os.ParcelUuid;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.nio.charset.StandardCharsets;
import java.util.UUID;

@SuppressLint("MissingPermission")
@CapacitorPlugin(
    name = "TcgPeripheral",
    permissions = {
        @Permission(
            alias = "bleAdvertise",
            strings = {
                Manifest.permission.BLUETOOTH_ADVERTISE,
                Manifest.permission.BLUETOOTH_CONNECT
            }
        )
    }
)
public class TcgPeripheralPlugin extends Plugin {
    private static final UUID SERVICE_UUID = UUID.fromString("0000fee1-0000-1000-8000-00805f9b34fb");
    private static final UUID CARD_CHARACTERISTIC_UUID = UUID.fromString("0000fee2-0000-1000-8000-00805f9b34fb");
    private static final UUID CLIENT_CONFIGURATION_UUID = UUID.fromString("00002902-0000-1000-8000-00805f9b34fb");
    private static final int MAX_CARD_PAYLOAD_BYTES = 512;
    private static final int MAX_ADVERTISING_NAME_BYTES = 12;

    private BluetoothLeAdvertiser advertiser;
    private BluetoothGattServer gattServer;
    private BluetoothGattCharacteristic cardCharacteristic;
    private BluetoothDevice connectedPeer;
    private BluetoothDevice notificationPeer;
    private AdvertiseCallback advertiseCallback;
    private PluginCall pendingStartCall;
    private String advertisingName = "Card Player";

    @PluginMethod
    public void startAdvertising(PluginCall call) {
        String requestedName = call.getString("name");
        requestedName = requestedName == null ? "" : requestedName.trim();
        int nameLength = requestedName.getBytes(StandardCharsets.UTF_8).length;
        if (requestedName.isEmpty() || nameLength > MAX_ADVERTISING_NAME_BYTES) {
            call.reject("Advertising name must be 1–12 UTF-8 bytes.");
            return;
        }

        if (advertiseCallback != null) {
            if (requestedName.equals(advertisingName)) {
                JSObject result = new JSObject();
                result.put("status", "Advertising");
                call.resolve(result);
                return;
            }

            advertiser.stopAdvertising(advertiseCallback);
            advertiseCallback = null;
            pendingStartCall = call;
            advertisingName = requestedName;
            startLeAdvertising();
            return;
        }

        if (pendingStartCall != null) {
            call.reject("Bluetooth advertising is already starting.");
            return;
        }

        advertisingName = requestedName;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            requestPermissionForAlias("bleAdvertise", call, "startAdvertisingAfterPermission");
        } else {
            openGattServer(call);
        }
    }

    @PermissionCallback
    private void startAdvertisingAfterPermission(PluginCall call) {
        openGattServer(call);
    }

    @PluginMethod
    public void stopAdvertising(PluginCall call) {
        closePeripheral();
        call.resolve();
    }

    @PluginMethod
    public void disconnectPeer(PluginCall call) {
        String requestedDeviceId = call.getString("deviceId");
        BluetoothGattServer server = gattServer;
        BluetoothDevice peer = connectedPeer;
        if (server == null || peer == null) {
            call.reject("No Bluetooth player is connected to this device.");
            return;
        }
        if (requestedDeviceId == null || !peer.getAddress().equals(requestedDeviceId)) {
            call.reject("The requested Bluetooth player is not connected to this device.");
            return;
        }

        server.cancelConnection(peer);
        call.resolve();
    }

    private void openGattServer(PluginCall call) {
        if (advertiseCallback != null) {
            JSObject result = new JSObject();
            result.put("status", "Advertising");
            call.resolve(result);
            return;
        }

        if (pendingStartCall != null) {
            call.reject("Bluetooth advertising is already starting.");
            return;
        }

        BluetoothManager manager = (BluetoothManager) getContext().getSystemService(Context.BLUETOOTH_SERVICE);
        BluetoothAdapter adapter = manager == null ? null : manager.getAdapter();
        if (adapter == null || !adapter.isEnabled()) {
            call.reject("Turn on Bluetooth before starting a trade broadcast.");
            return;
        }

        advertiser = adapter.getBluetoothLeAdvertiser();
        if (advertiser == null) {
            call.reject("This device does not support Bluetooth LE advertising.");
            return;
        }

        pendingStartCall = call;
        gattServer = manager.openGattServer(getContext(), gattServerCallback);
        if (gattServer == null) {
            failStart("Could not open the Bluetooth GATT server.");
            return;
        }

        BluetoothGattService service = new BluetoothGattService(
            SERVICE_UUID,
            BluetoothGattService.SERVICE_TYPE_PRIMARY
        );
        BluetoothGattCharacteristic cardCharacteristic = new BluetoothGattCharacteristic(
            CARD_CHARACTERISTIC_UUID,
            BluetoothGattCharacteristic.PROPERTY_WRITE
                | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE
                | BluetoothGattCharacteristic.PROPERTY_NOTIFY,
            BluetoothGattCharacteristic.PERMISSION_WRITE
        );
        BluetoothGattDescriptor clientConfiguration = new BluetoothGattDescriptor(
            CLIENT_CONFIGURATION_UUID,
            BluetoothGattDescriptor.PERMISSION_READ | BluetoothGattDescriptor.PERMISSION_WRITE
        );
        cardCharacteristic.addDescriptor(clientConfiguration);
        this.cardCharacteristic = cardCharacteristic;
        service.addCharacteristic(this.cardCharacteristic);

        if (!gattServer.addService(service)) {
            failStart("Could not register the card trading service.");
        }
    }

    private final BluetoothGattServerCallback gattServerCallback = new BluetoothGattServerCallback() {
        @Override
        public void onServiceAdded(int status, BluetoothGattService service) {
            if (!SERVICE_UUID.equals(service.getUuid()) || pendingStartCall == null) {
                return;
            }
            if (status != BluetoothGatt.GATT_SUCCESS) {
                failStart("Could not register the card trading service (status " + status + ").");
                return;
            }
            startLeAdvertising();
        }

        @Override
        public void onCharacteristicWriteRequest(
            BluetoothDevice device,
            int requestId,
            BluetoothGattCharacteristic characteristic,
            boolean preparedWrite,
            boolean responseNeeded,
            int offset,
            byte[] value
        ) {
            if (!SERVICE_UUID.equals(characteristic.getService().getUuid())
                || !CARD_CHARACTERISTIC_UUID.equals(characteristic.getUuid())
                || preparedWrite
                || offset != 0
                || value == null
                || value.length > MAX_CARD_PAYLOAD_BYTES) {
                if (responseNeeded && gattServer != null) {
                    int error = offset != 0 ? BluetoothGatt.GATT_INVALID_OFFSET : BluetoothGatt.GATT_INVALID_ATTRIBUTE_LENGTH;
                    gattServer.sendResponse(device, requestId, error, offset, null);
                }
                return;
            }

            if (responseNeeded && gattServer != null) {
                gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, 0, null);
            }

            JSObject event = new JSObject();
            event.put("value", new String(value, StandardCharsets.UTF_8));
            notifyListeners("cardReceived", event);
        }

        @Override
        public void onDescriptorWriteRequest(
            BluetoothDevice device,
            int requestId,
            BluetoothGattDescriptor descriptor,
            boolean preparedWrite,
            boolean responseNeeded,
            int offset,
            byte[] value
        ) {
            if (!CLIENT_CONFIGURATION_UUID.equals(descriptor.getUuid())
                || preparedWrite
                || offset != 0
                || value == null) {
                if (responseNeeded && gattServer != null) {
                    gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_INVALID_ATTRIBUTE_LENGTH, offset, null);
                }
                return;
            }

            if (java.util.Arrays.equals(value, BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE)) {
                notificationPeer = device;
            } else if (java.util.Arrays.equals(value, BluetoothGattDescriptor.DISABLE_NOTIFICATION_VALUE)) {
                if (device.equals(notificationPeer)) {
                    notificationPeer = null;
                }
            } else {
                if (responseNeeded && gattServer != null) {
                    gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_REQUEST_NOT_SUPPORTED, offset, null);
                }
                return;
            }

            if (responseNeeded && gattServer != null) {
                gattServer.sendResponse(device, requestId, BluetoothGatt.GATT_SUCCESS, offset, null);
            }
        }

        @Override
        public void onConnectionStateChange(BluetoothDevice device, int status, int newState) {
            if (status != BluetoothGatt.GATT_SUCCESS) {
                android.util.Log.w("TcgPeripheral", "GATT connection state changed with status " + status);
            }
            if (newState == android.bluetooth.BluetoothProfile.STATE_CONNECTED) {
                connectedPeer = device;
                JSObject event = new JSObject();
                event.put("deviceId", device.getAddress());
                event.put("name", device.getName() == null ? "Nearby player" : device.getName());
                event.put("connected", true);
                event.put("status", "Connected via Bluetooth host");
                notifyListeners("peerConnectionUpdated", event);
            } else if (newState == android.bluetooth.BluetoothProfile.STATE_DISCONNECTED) {
                if (device.equals(connectedPeer)) {
                    connectedPeer = null;
                }
                if (device.equals(notificationPeer)) {
                    notificationPeer = null;
                }
                JSObject event = new JSObject();
                event.put("deviceId", device.getAddress());
                event.put("name", device.getName() == null ? "Nearby player" : device.getName());
                event.put("connected", false);
                event.put(
                    "status",
                    status == BluetoothGatt.GATT_SUCCESS
                        ? "Disconnected"
                        : "Bluetooth disconnected unexpectedly (GATT status " + status + ")."
                );
                notifyListeners("peerConnectionUpdated", event);
            }
        }
    };

    @PluginMethod
    public void notifyPeer(PluginCall call) {
        String value = call.getString("value");
        BluetoothGattServer server = gattServer;
        BluetoothGattCharacteristic characteristic = cardCharacteristic;
        BluetoothDevice device = notificationPeer;
        if (value == null || server == null || characteristic == null || device == null) {
            call.reject("No Bluetooth player is connected and subscribed for replies.");
            return;
        }

        byte[] bytes = value.getBytes(StandardCharsets.UTF_8);
        if (bytes.length > MAX_CARD_PAYLOAD_BYTES) {
            call.reject("Bluetooth message exceeds the 512-byte limit.");
            return;
        }

        boolean accepted;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            accepted = server.notifyCharacteristicChanged(device, characteristic, false, bytes) == BluetoothGatt.GATT_SUCCESS;
        } else {
            characteristic.setValue(bytes);
            accepted = server.notifyCharacteristicChanged(device, characteristic, false);
        }
        if (accepted) {
            call.resolve();
        } else {
            call.reject("Bluetooth notification could not be queued.");
        }
    }

    private void startLeAdvertising() {
        if (advertiser == null || pendingStartCall == null) {
            return;
        }

        AdvertiseSettings settings = new AdvertiseSettings.Builder()
            .setAdvertiseMode(AdvertiseSettings.ADVERTISE_MODE_BALANCED)
            .setTxPowerLevel(AdvertiseSettings.ADVERTISE_TX_POWER_LOW)
            .setConnectable(true)
            .setTimeout(0)
            .build();
        AdvertiseData data = new AdvertiseData.Builder()
            .addServiceUuid(new ParcelUuid(SERVICE_UUID))
            .setIncludeDeviceName(false)
            .build();
        AdvertiseData scanResponse = new AdvertiseData.Builder()
            .addServiceData(
                new ParcelUuid(SERVICE_UUID),
                advertisingName.getBytes(StandardCharsets.UTF_8)
            )
            .build();

        advertiseCallback = new AdvertiseCallback() {
            @Override
            public void onStartSuccess(AdvertiseSettings settingsInEffect) {
                PluginCall call = pendingStartCall;
                pendingStartCall = null;
                if (call != null) {
                    JSObject result = new JSObject();
                    result.put("status", "Advertising");
                    call.resolve(result);
                }
            }

            @Override
            public void onStartFailure(int errorCode) {
                failStart("Bluetooth advertising failed (code " + errorCode + ").");
            }
        };

        advertiser.startAdvertising(settings, data, scanResponse, advertiseCallback);
    }

    private void failStart(String message) {
        PluginCall call = pendingStartCall;
        pendingStartCall = null;
        closePeripheral();
        if (call != null) {
            call.reject(message);
        }
    }

    private void closePeripheral() {
        if (advertiser != null && advertiseCallback != null) {
            advertiser.stopAdvertising(advertiseCallback);
        }
        advertiseCallback = null;
        connectedPeer = null;
        notificationPeer = null;
        cardCharacteristic = null;
        if (gattServer != null) {
            gattServer.close();
            gattServer = null;
        }
    }

    @Override
    protected void handleOnDestroy() {
        closePeripheral();
        super.handleOnDestroy();
    }
}
