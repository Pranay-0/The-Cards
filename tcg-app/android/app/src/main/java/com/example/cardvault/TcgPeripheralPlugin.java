package com.example.cardvault;

import android.Manifest;
import android.annotation.SuppressLint;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothGatt;
import android.bluetooth.BluetoothGattCharacteristic;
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
    private static final int MAX_CARD_PAYLOAD_BYTES = 512;

    private BluetoothLeAdvertiser advertiser;
    private BluetoothGattServer gattServer;
    private AdvertiseCallback advertiseCallback;
    private PluginCall pendingStartCall;

    @PluginMethod
    public void startAdvertising(PluginCall call) {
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
            BluetoothGattCharacteristic.PROPERTY_WRITE | BluetoothGattCharacteristic.PROPERTY_WRITE_NO_RESPONSE,
            BluetoothGattCharacteristic.PERMISSION_WRITE
        );
        service.addCharacteristic(cardCharacteristic);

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
        public void onConnectionStateChange(BluetoothDevice device, int status, int newState) {
            if (status != BluetoothGatt.GATT_SUCCESS) {
                android.util.Log.w("TcgPeripheral", "GATT connection state changed with status " + status);
            }
        }
    };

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

        advertiser.startAdvertising(settings, data, advertiseCallback);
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
