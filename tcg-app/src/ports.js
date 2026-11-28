import { BleClient } from '@capacitor-community/bluetooth-le';
import { Capacitor, registerPlugin } from '@capacitor/core';

const TCG_SERVICE_UUID = '0000fee1-0000-1000-8000-00805f9b34fb';
const TCG_CHAR_UUID = '0000fee2-0000-1000-8000-00805f9b34fb';
const STORAGE_KEY = 'tcg-vault-state';
const Peripheral = registerPlugin('TcgPeripheral');

function wireUpPorts(app) {
  let bleInitialized = false;
  let isScanning = false;
  let scanTimeout = null;
  let connectedDeviceId = null;
  let connectedDeviceName = '';
  const deviceNames = new Map();

  const sendScanStatus = (status) => {
    app.ports.scanUpdated.send({ status });
  };

  app.ports.saveState.subscribe((state) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (error) {
      console.error('Could not save collection state:', error);
    }
  });

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      app.ports.stateLoaded.send(JSON.parse(raw));
    }
  } catch (error) {
    console.error('Could not load collection state:', error);
  }

  const initializeBle = async () => {
    if (!bleInitialized) {
      await BleClient.initialize({ androidNeverForLocation: true });
      bleInitialized = true;
    }
  };

  if (Capacitor.getPlatform() === 'android') {
    Peripheral.addListener('cardReceived', ({ value }) => {
      try {
        app.ports.dataReceived.send(JSON.parse(value));
      } catch (error) {
        console.error('Received invalid card data:', error);
        app.ports.dataReceived.send({ invalidPayload: true });
      }
    }).catch((error) => {
      console.error('Could not listen for Bluetooth card transfers:', error);
    });
  }

  app.ports.startAdvertising.subscribe(async () => {
    if (Capacitor.getPlatform() !== 'android') {
      app.ports.advertisingUpdated.send({ status: 'Bluetooth trading requires the Android app.' });
      return;
    }

    try {
      const result = await Peripheral.startAdvertising();
      app.ports.advertisingUpdated.send({ status: result.status || 'Advertising' });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      console.error('Bluetooth advertising failed:', error);
      app.ports.advertisingUpdated.send({ status: `Broadcast unavailable: ${message}` });
    }
  });

  app.ports.scanDevices.subscribe(async () => {
    if (isScanning) {
      return;
    }

    try {
      if (Capacitor.getPlatform() === 'web') {
        sendScanStatus('Bluetooth scanning requires the native app.');
        return;
      }

      isScanning = true;
      await initializeBle();
      await BleClient.stopLEScan().catch((error) => {
        console.warn('Could not clear a previous Bluetooth scan:', error);
      });

      await BleClient.requestLEScan({ services: [TCG_SERVICE_UUID] }, (result) => {
        app.ports.deviceFound.send({
          id: result.device.deviceId,
          name: result.device.name || 'Nearby player',
        });
        deviceNames.set(result.device.deviceId, result.device.name || 'Nearby player');
      });

      if (scanTimeout) {
        clearTimeout(scanTimeout);
      }

      scanTimeout = setTimeout(async () => {
        try {
          await BleClient.stopLEScan();
          sendScanStatus('Search complete');
        } catch (error) {
          console.error('Could not stop Bluetooth scan:', error);
          sendScanStatus('Bluetooth scan did not stop cleanly.');
        } finally {
          isScanning = false;
          scanTimeout = null;
        }
      }, 12000);
    } catch (error) {
      console.error('Bluetooth scan failed:', error);
      isScanning = false;
      sendScanStatus(`Bluetooth scan unavailable: ${error instanceof Error ? error.message : String(error)}`);
    }
  });

  app.ports.connectDevice.subscribe(async (deviceId) => {
    try {
      await initializeBle();

      if (isScanning) {
        if (scanTimeout) {
          clearTimeout(scanTimeout);
          scanTimeout = null;
        }
        try {
          await BleClient.stopLEScan();
        } catch (error) {
          console.warn('Could not stop scanning before connecting:', error);
        }
        isScanning = false;
        sendScanStatus('Search complete');
      }

      if (connectedDeviceId && connectedDeviceId !== deviceId) {
        await BleClient.disconnect(connectedDeviceId).catch((error) => {
          console.warn('Could not close the previous Bluetooth connection:', error);
        });
      }

      await BleClient.connect(deviceId, () => {
        if (connectedDeviceId === deviceId) {
          connectedDeviceId = null;
          app.ports.connectionUpdated.send({
            deviceId,
            name: connectedDeviceName || 'Nearby player',
            connected: false,
            status: 'Disconnected',
          });
        }
      });

      connectedDeviceId = deviceId;
      connectedDeviceName = deviceNames.get(deviceId) || 'Nearby player';
      await BleClient.discoverServices(deviceId);

      try {
        const mtu = await BleClient.getMtu(deviceId);
        console.info(`Bluetooth link ready (MTU ${mtu}).`);
      } catch (error) {
        console.warn('Bluetooth MTU could not be read; continuing with the negotiated link:', error);
      }

      app.ports.connectionUpdated.send({
        deviceId,
        name: connectedDeviceName,
        connected: true,
        status: 'Connected',
      });
    } catch (error) {
      console.error('Bluetooth connection failed:', error);
      if (connectedDeviceId === deviceId) {
        connectedDeviceId = null;
      }
      app.ports.connectionUpdated.send({
        deviceId,
        name: 'Nearby player',
        connected: false,
        status: `Connection failed: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  });

  app.ports.sendTradeData.subscribe(async (card) => {
    const cardId = card.i;
    const cardName = card.n;
    if (!connectedDeviceId) {
      app.ports.tradeUpdated.send({
        id: cardId,
        success: false,
        status: 'Trade failed: no player is connected. Your card is safe.',
      });
      return;
    }

    try {
      const bytes = new TextEncoder().encode(JSON.stringify(card));
      const packet = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      await BleClient.write(
        connectedDeviceId,
        TCG_SERVICE_UUID,
        TCG_CHAR_UUID,
        new DataView(packet),
      );
      app.ports.tradeUpdated.send({
        id: cardId,
        success: true,
        status: `Traded ${cardName} successfully.`,
      });
    } catch (error) {
      console.error('Card transfer failed:', error);
      app.ports.tradeUpdated.send({
        id: cardId,
        success: false,
        status: `Trade failed: ${error instanceof Error ? error.message : String(error)}. Your card is safe.`,
      });
    }
  });
}

window.wireUpPorts = wireUpPorts;
