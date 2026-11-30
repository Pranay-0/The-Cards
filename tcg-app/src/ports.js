import { BleClient } from '@capacitor-community/bluetooth-le';
import { Capacitor, registerPlugin } from '@capacitor/core';
import { canonicalResult, resolveBattle as runBattle, RULE_VERSION, sha256 } from './battle.js';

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
  let peripheralDeviceId = null;
  let peripheralDeviceName = '';
  const deviceNames = new Map();
  let battleWriteSequence = 0;
  let payloadSendQueue = Promise.resolve();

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
    app.ports.stateLoaded.send(raw ? JSON.parse(raw) : {});
  } catch (error) {
    console.error('Could not load collection state:', error);
    app.ports.stateLoaded.send({});
  }

  const initializeBle = async () => {
    if (!bleInitialized) {
      await BleClient.initialize({ androidNeverForLocation: true });
      bleInitialized = true;
    }
  };

  const parseIncomingPacket = (value, source) => {
    try {
      const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
      app.ports.dataReceived.send(JSON.parse(new TextDecoder().decode(bytes)));
    } catch (error) {
      console.error(`Received invalid Bluetooth data from ${source}:`, error);
      app.ports.dataReceived.send({ invalidPayload: true });
    }
  };

  const advertisedPlayerName = (result) => {
    const serviceData = Object.entries(result.serviceData ?? {}).find(
      ([uuid]) => uuid.toLowerCase() === TCG_SERVICE_UUID,
    )?.[1];
    if (serviceData) {
      const name = new TextDecoder().decode(serviceData).trim();
      if (name) {
        return name;
      }
    }

    return result.localName || result.device.name || 'Nearby player';
  };

  const notifyCombinedConnection = (deviceId, name, status) => {
    const connected = connectedDeviceId === deviceId || peripheralDeviceId === deviceId;
    const disconnectedStatus =
      status && status !== 'Disconnected' && status !== 'Connected via Bluetooth host'
        ? status
        : 'Disconnected';
    app.ports.connectionUpdated.send({
      deviceId,
      name: name || connectedDeviceName || peripheralDeviceName || 'Nearby player',
      connected,
      status: connected ? status : disconnectedStatus,
    });
  };

  const sendPayloadToPeer = async (deviceId, payload) => {
    if (!deviceId) {
      throw new Error('No expected Bluetooth player was specified.');
    }

    const bytes = new TextEncoder().encode(JSON.stringify(payload));
    if (bytes.byteLength > 512) {
      throw new Error(`Packet is ${bytes.byteLength} bytes; the Bluetooth limit is 512 bytes.`);
    }

    if (connectedDeviceId === deviceId) {
      const packetBuffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
      await BleClient.write(
        deviceId,
        TCG_SERVICE_UUID,
        TCG_CHAR_UUID,
        new DataView(packetBuffer),
      );
      return;
    }

    if (Capacitor.getPlatform() === 'android' && peripheralDeviceId === deviceId) {
      await Peripheral.notifyPeer({ value: new TextDecoder().decode(bytes) });
      return;
    }

    throw new Error('The expected player is no longer connected.');
  };

  const queuePayloadToPeer = (deviceId, payload) => {
    const delivery = payloadSendQueue.then(() => sendPayloadToPeer(deviceId, payload));
    payloadSendQueue = delivery.catch(() => {});
    return delivery;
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

    Peripheral.addListener('peerConnectionUpdated', ({ deviceId, name, connected, status }) => {
      const peerName = deviceNames.get(deviceId) || name || 'Nearby player';
      if (connected) {
        peripheralDeviceId = deviceId;
        peripheralDeviceName = peerName;
        deviceNames.set(deviceId, peripheralDeviceName);
      } else if (peripheralDeviceId === deviceId) {
        peripheralDeviceId = null;
        peripheralDeviceName = '';
      }
      notifyCombinedConnection(deviceId, peerName, status);
    }).catch((error) => {
      console.error('Could not listen for Bluetooth peer connection changes:', error);
    });
  }

  app.ports.startAdvertising.subscribe(async (name) => {
    const advertisingName = typeof name === 'string' ? name.trim() : '';
    const nameByteLength = new TextEncoder().encode(advertisingName).byteLength;
    if (!advertisingName || nameByteLength > 12) {
      app.ports.advertisingUpdated.send({
        status: 'Name must be 1–12 bytes.',
      });
      return;
    }

    if (Capacitor.getPlatform() !== 'android') {
      app.ports.advertisingUpdated.send({ status: 'Android required' });
      return;
    }

    try {
      const result = await Peripheral.startAdvertising({ name: advertisingName });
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
        const name = advertisedPlayerName(result);
        app.ports.deviceFound.send({
          id: result.device.deviceId,
          name,
        });
        deviceNames.set(result.device.deviceId, name);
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
          notifyCombinedConnection(deviceId, connectedDeviceName, 'Connected via Bluetooth host');
        }
      });

      connectedDeviceId = deviceId;
      connectedDeviceName = deviceNames.get(deviceId) || 'Nearby player';
      await BleClient.discoverServices(deviceId);

      try {
        await BleClient.startNotifications(deviceId, TCG_SERVICE_UUID, TCG_CHAR_UUID, (value) => {
          parseIncomingPacket(value, connectedDeviceName || 'nearby player');
        });
      } catch (error) {
        throw new Error(`Could not enable battle and trade replies: ${error instanceof Error ? error.message : String(error)}`);
      }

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
        await BleClient.disconnect(deviceId).catch((disconnectError) => {
          console.warn('Could not close the failed Bluetooth connection:', disconnectError);
        });
      }
      app.ports.connectionUpdated.send({
        deviceId,
        name: 'Nearby player',
        connected: false,
        status: `Connection failed: ${error instanceof Error ? error.message : String(error)}`,
      });
    }
  });

  app.ports.disconnectDevice.subscribe(async (deviceId) => {
    const name = deviceNames.get(deviceId) || connectedDeviceName || peripheralDeviceName || 'Nearby player';
    const disconnectErrors = [];
    const wasCentralPeer = connectedDeviceId === deviceId;
    const wasPeripheralPeer = peripheralDeviceId === deviceId;

    if (!wasCentralPeer && !wasPeripheralPeer) {
      app.ports.connectionUpdated.send({
        deviceId,
        name,
        connected: false,
        status: 'The Bluetooth connection is no longer active.',
      });
      return;
    }

    if (wasCentralPeer) {
      try {
        await BleClient.disconnect(deviceId);
        if (connectedDeviceId === deviceId) {
          connectedDeviceId = null;
          connectedDeviceName = '';
          notifyCombinedConnection(deviceId, name, 'Disconnected');
        }
      } catch (error) {
        console.error('Could not disconnect from the Bluetooth player:', error);
        disconnectErrors.push(error);
      }
    }

    if (wasPeripheralPeer) {
      try {
        await Peripheral.disconnectPeer({ deviceId });
      } catch (error) {
        console.error('Could not disconnect the Bluetooth player from this device:', error);
        disconnectErrors.push(error);
      }
    }

    if (disconnectErrors.length > 0) {
      const connected = connectedDeviceId === deviceId || peripheralDeviceId === deviceId;
      const details = disconnectErrors
        .map((error) => (error instanceof Error ? error.message : String(error)))
        .join('; ');
      app.ports.connectionUpdated.send({
        deviceId,
        name,
        connected,
        status: `Disconnect failed: ${details}`,
      });
    }
  });

  app.ports.sendTradeData.subscribe(async ({ peerId, id, packet }) => {
    if (!peerId) {
      app.ports.tradeUpdated.send({
        id,
        success: false,
        status: 'Trade failed: no player is connected. Your card is safe.',
      });
      return;
    }

    try {
      await queuePayloadToPeer(peerId, packet);
      const message =
        packet.t === 'trade'
          ? `Trade message for ${packet.c.name} sent.`
          : packet.t === 'tradeOffer'
            ? 'Card exchange offer sent.'
            : packet.t === 'tradeCounter'
              ? 'Return card offer sent.'
              : packet.t === 'tradeCommit'
                ? 'Exchange confirmation sent.'
                : packet.t === 'tradeCancel'
                  ? 'Exchange cancellation sent.'
                  : 'Trade message sent.';
      app.ports.tradeUpdated.send({
        id,
        success: true,
        status: message,
      });
    } catch (error) {
      console.error('Card transfer failed:', error);
      app.ports.tradeUpdated.send({
        id,
        success: false,
        status: `Trade failed: ${error instanceof Error ? error.message : String(error)}. Your card is safe.`,
      });
    }
  });

  app.ports.sendBattleData.subscribe(({ peerId, packet }) => {
    const requestId = ++battleWriteSequence;
    queuePayloadToPeer(peerId, packet).then(
      () => app.ports.battleWriteUpdated.send({ requestId, success: true, status: 'Bluetooth message sent.' }),
      (error) => {
        console.error('Battle Bluetooth write failed:', error);
        app.ports.battleWriteUpdated.send({
          requestId,
          success: false,
          status: `Bluetooth message could not be sent: ${error instanceof Error ? error.message : String(error)}`,
        });
      },
    );
  });

  app.ports.prepareBattle.subscribe(async ({ order, version }) => {
    try {
      if (!globalThis.crypto?.getRandomValues || !globalThis.crypto?.subtle) {
        throw new Error('Secure randomness or SHA-256 is unavailable on this device.');
      }
      const entropy = globalThis.crypto.getRandomValues(new Uint8Array(20));
      const seed = Array.from(entropy.slice(0, 4), (byte) => byte.toString(16).padStart(2, '0')).join('');
      const nonce = Array.from(entropy.slice(4), (byte) => byte.toString(16).padStart(2, '0')).join('');
      const commit = await sha256(JSON.stringify({ v: version, s: seed, n: nonce, o: order }));
      app.ports.battlePrepared.send({ seed, nonce, commit });
    } catch (error) {
      console.error('Could not prepare battle commitment:', error);
      app.ports.battlePrepared.send({
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  app.ports.verifyBattleReveal.subscribe(async ({ version, seed, nonce, order, commit, deckIds }) => {
    try {
      if (version !== RULE_VERSION) {
        throw new Error('The opponent uses a different battle rule version.');
      }
      if (
        !/^[0-9a-f]{8}$/i.test(seed)
        || !/^[0-9a-f]{32}$/i.test(nonce)
        || !Array.isArray(order)
        || order.length !== 6
        || new Set(order).size !== 6
        || !Array.isArray(deckIds)
        || order.some((cardId) => !deckIds.includes(cardId))
      ) {
        throw new Error('The opponent revealed an invalid card order.');
      }
      const expected = await sha256(JSON.stringify({ v: version, s: seed, n: nonce, o: order }));
      app.ports.battleRevealChecked.send({
        valid: expected === commit,
        seed,
        nonce,
        order,
        error: expected === commit ? '' : 'The opponent’s reveal does not match their commitment.',
      });
    } catch (error) {
      console.error('Could not verify battle reveal:', error);
      app.ports.battleRevealChecked.send({
        valid: false,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });

  app.ports.resolveBattle.subscribe(async ({ seedA, seedB, deckA, deckB }) => {
    try {
      const combinedSeed = (Number.parseInt(seedA, 16) ^ Number.parseInt(seedB, 16)) >>> 0;
      const result = runBattle(combinedSeed, deckA, deckB);
      const hash = await sha256(canonicalResult(result));
      await new Promise((resolve) => setTimeout(resolve, 1100));
      app.ports.battleResolved.send({ ...result, hash });
    } catch (error) {
      console.error('Could not resolve battle:', error);
      app.ports.battleResolved.send({
        error: error instanceof Error ? error.message : String(error),
      });
    }
  });
}

window.wireUpPorts = wireUpPorts;
