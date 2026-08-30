import {
  BleManager,
  Device,
  Characteristic,
  State,
  Subscription,
} from 'react-native-ble-plx';
import { PermissionsAndroid, Platform } from 'react-native';

// Maternalink Smart Belt BLE identifiers (ESP32 firmware)
export const MATERNALINK_SERVICE_UUID = '4fafc201-1fb5-459e-8fcc-c5c5c6b0bf00';
export const TELEMETRY_CHARACTERISTIC_UUID =
  'beb5483e-36e1-4688-b7f5-ea07361b26a8';
export const BATTERY_CHARACTERISTIC_UUID =
  'beb5483e-36e1-4688-b7f5-ea07361b26a9';

// Substrings used to identify the belt from an advertised device name.
const DEVICE_NAME_MATCHERS = ['maternalink', 'maternal', 'smb', 'esp32', 'smartmaternalbelt', 'smartmaternal'];

export interface BeltTelemetry {
  rawAdc?: number;
  flexPercent?: number;
  intensity?: number;
  batteryLevel?: number;
  heartRate?: number;
  temperature?: number;
  emg?: number;
  activityLevel?: number;
  spo2?: number;
  gsr?: number;
  gsrChange?: number;
  pitch?: number;
  roll?: number;
  motion?: string;
}

type TelemetryCallback = (data: BeltTelemetry) => void;
type ConnectionCallback = (connected: boolean, deviceName?: string) => void;

function decodeBleValue(base64: string): string {
  if (typeof globalThis.atob === 'function') {
    return globalThis.atob(base64);
  }
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
  let output = '';
  let i = 0;
  const input = base64.replace(/[^A-Za-z0-9+/=]/g, '');
  while (i < input.length) {
    const enc1 = chars.indexOf(input.charAt(i++));
    const enc2 = chars.indexOf(input.charAt(i++));
    const enc3 = chars.indexOf(input.charAt(i++));
    const enc4 = chars.indexOf(input.charAt(i++));
    const chr1 = (enc1 << 2) | (enc2 >> 4);
    const chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
    const chr3 = ((enc3 & 3) << 6) | enc4;
    output += String.fromCharCode(chr1);
    if (enc3 !== 64) {
      output += String.fromCharCode(chr2);
    }
    if (enc4 !== 64) {
      output += String.fromCharCode(chr3);
    }
  }
  return output;
}

/** Returns a finite number from an unknown value, or undefined. */
function toFiniteNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value)
    ? value
    : undefined;
}

class BluetoothService {
  private manager: BleManager | null = null;
  private connectedDevice: Device | null = null;
  private telemetrySubscription: Subscription | null = null;
  private disconnectSubscription: Subscription | null = null;
  private onTelemetry: TelemetryCallback | null = null;
  private onConnectionChange: ConnectionCallback | null = null;
  private telemetryListeners = new Set<TelemetryCallback>();
  private flexBaseline1: number | null = null;
  private flexBaseline2: number | null = null;

  private isScanning = false;
  private scanTimeoutId: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    try {
      this.manager = new BleManager();
    } catch (e) {
      console.warn(
        'BluetoothService: Native BleManager not available. Bluetooth features will be disabled (fallback mode enabled for Expo Go).',
        e
      );
      this.manager = null;
    }
  }

  setTelemetryCallback(cb: TelemetryCallback | null) {
    this.onTelemetry = cb;
  }

  addTelemetryListener(cb: TelemetryCallback) {
    this.telemetryListeners.add(cb);
  }

  removeTelemetryListener(cb: TelemetryCallback) {
    this.telemetryListeners.delete(cb);
  }

  setConnectionCallback(cb: ConnectionCallback | null) {
    this.onConnectionChange = cb;
  }

  async requestPermissions(): Promise<boolean> {
    if (Platform.OS !== 'android') {
      return true;
    }

    const apiLevel = Platform.Version as number;
    if (apiLevel >= 31) {
      const results = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      ]);
      return (
        results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        results[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
          PermissionsAndroid.RESULTS.GRANTED
      );
    }

    const location = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
    );
    return location === PermissionsAndroid.RESULTS.GRANTED;
  }

  async isBluetoothEnabled(): Promise<boolean> {
    if (!this.manager) {
      return false;
    }
    try {
      const state = await this.manager.state();
      return state === State.PoweredOn;
    } catch {
      return false;
    }
  }

  /**
   * Scans for the belt and reports matches via `onDeviceFound`. Resolves once
   * the scan window elapses (or `stopScan()` is called). Guards against
   * overlapping scans and always tears down the native scan + timer, even on
   * error, so a failed scan can't leak a pending timeout.
   */
  async scanForDevices(
    onDeviceFound: (device: Device) => void,
    timeoutMs = 12000
  ): Promise<void> {
    if (!this.manager) {
      throw new Error(
        'Bluetooth scan is not supported in this environment (Expo Go). Please run the native development build or record manually.'
      );
    }
    if (this.isScanning) {
      throw new Error('A Bluetooth scan is already in progress.');
    }

    const enabled = await this.isBluetoothEnabled();
    if (!enabled) {
      throw new Error(
        'Bluetooth is turned off. Please enable it in your device settings.'
      );
    }

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error(
        'Bluetooth permissions are required to scan for the maternal belt.'
      );
    }

    this.isScanning = true;
    const discovered = new Set<string>();

    return new Promise((resolve, reject) => {
      let settled = false;

      const finish = (error?: Error) => {
        if (settled) {
          return;
        }
        settled = true;
        this.isScanning = false;
        if (this.scanTimeoutId) {
          clearTimeout(this.scanTimeoutId);
          this.scanTimeoutId = null;
        }
        this.manager?.stopDeviceScan();
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      };

      this.manager!.startDeviceScan(
        null,
        { allowDuplicates: false },
        (error, device) => {
          if (error) {
            finish(error);
            return;
          }
          if (!device?.id || discovered.has(device.id)) {
            return;
          }

          console.log(`[BLE Scan] Discovered device: Name="${device.name || ''}", LocalName="${device.localName || ''}", ID="${device.id}"`);

          // Show all nearby BLE devices in proximity to test if BLE is working in general
          discovered.add(device.id);
          onDeviceFound(device);
        }
      );

      this.scanTimeoutId = setTimeout(() => finish(), timeoutMs);
    });
  }

  /** Cancels an in-progress scan early. Safe to call even if not scanning. */
  stopScan(): void {
    if (this.scanTimeoutId) {
      clearTimeout(this.scanTimeoutId);
      this.scanTimeoutId = null;
    }
    this.manager?.stopDeviceScan();
    this.isScanning = false;
  }

  async connect(device: Device): Promise<Device> {
    this.flexBaseline1 = null;
    this.flexBaseline2 = null;
    // 1. Stop active scans to free up adapter resources and prevent OS-level collision
    this.stopScan();

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Bluetooth permissions were denied.');
    }

    try {
      await this.manager?.cancelDeviceConnection(device.id);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch {}

    await this.disconnect();

    const connected = await device.connect({ timeout: 15000 });
    
    // 2. Add connection settle delay before discovering services
    await new Promise((resolve) => setTimeout(resolve, 250));
    await connected.discoverAllServicesAndCharacteristics();

    // 3. Negotiate larger MTU size on Android for ESP32 telemetry telemetry stability
    if (Platform.OS === 'android') {
      await connected.requestMTU(512).catch((mtuErr) => {
        console.warn('BluetoothService: Failed to negotiate MTU:', mtuErr);
      });
    }

    this.connectedDevice = connected;

    // Detect drops that happen outside our control (out of range, belt
    // powered off, etc.) so state doesn't go stale.
    this.disconnectSubscription =
      this.manager?.onDeviceDisconnected(connected.id, () => {
        this.handleUnexpectedDisconnect();
      }) ?? null;

    this.onConnectionChange?.(
      true,
      connected.name || connected.localName || 'Smart Belt'
    );

    try {
      await this.subscribeToTelemetry(connected);
    } catch (e) {
      console.warn('BluetoothService: Connected, but could not subscribe to telemetry services (not a Maternalink Belt):', e);
    }
    return connected;
  }

  async connectById(deviceId: string): Promise<Device> {
    this.flexBaseline1 = null;
    this.flexBaseline2 = null;
    // 1. Stop active scans to free up adapter resources and prevent OS-level collision
    this.stopScan();

    if (!this.manager) {
      throw new Error(
        'Bluetooth is not supported in this environment (Expo Go).'
      );
    }

    const hasPermission = await this.requestPermissions();
    if (!hasPermission) {
      throw new Error('Bluetooth permissions were denied.');
    }

    try {
      await this.manager.cancelDeviceConnection(deviceId);
      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch {}

    await this.disconnect();

    const connected = await this.manager.connectToDevice(deviceId, { timeout: 15000 });
    
    // 2. Add connection settle delay before discovering services
    await new Promise((resolve) => setTimeout(resolve, 250));
    await connected.discoverAllServicesAndCharacteristics();

    // 3. Negotiate larger MTU size on Android for ESP32 telemetry stability
    if (Platform.OS === 'android') {
      await connected.requestMTU(512).catch((mtuErr) => {
        console.warn('BluetoothService: Failed to negotiate MTU:', mtuErr);
      });
    }

    this.connectedDevice = connected;

    // Detect drops that happen outside our control (out of range, belt
    // powered off, etc.) so state doesn't go stale.
    this.disconnectSubscription =
      this.manager.onDeviceDisconnected(connected.id, () => {
        this.handleUnexpectedDisconnect();
      }) ?? null;

    this.onConnectionChange?.(
      true,
      connected.name || connected.localName || 'Smart Belt'
    );

    try {
      await this.subscribeToTelemetry(connected);
    } catch (e) {
      console.warn('BluetoothService: Connected, but could not subscribe to telemetry services (not a Maternalink Belt):', e);
    }
    return connected;
  }

  private handleUnexpectedDisconnect(): void {
    this.telemetrySubscription?.remove();
    this.telemetrySubscription = null;
    this.disconnectSubscription?.remove();
    this.disconnectSubscription = null;
    this.connectedDevice = null;
    this.onConnectionChange?.(false);
  }

  private async subscribeToTelemetry(device: Device): Promise<void> {
    this.telemetrySubscription?.remove();

    this.telemetrySubscription = device.monitorCharacteristicForService(
      MATERNALINK_SERVICE_UUID,
      TELEMETRY_CHARACTERISTIC_UUID,
      (error, characteristic) => {
        if (error || !characteristic?.value) {
          return;
        }
        const parsed = this.parseTelemetry(characteristic);
        if (parsed) {
          this.onTelemetry?.(parsed);
          this.telemetryListeners.forEach((cb) => {
            try {
              cb(parsed);
            } catch (err) {
              console.error('Error in telemetry listener:', err);
            }
          });
        }
      }
    );
  }

  private parseTelemetry(characteristic: Characteristic): BeltTelemetry | null {
    try {
      const decoded = decodeBleValue(characteristic.value!);
      const data = JSON.parse(decoded);

      // Dynamically calibrate flex sensor baseline if not set yet
      if (this.flexBaseline1 === null && data.flex1 !== undefined) {
        this.flexBaseline1 = data.flex1;
      }
      if (this.flexBaseline2 === null && data.flex2 !== undefined) {
        this.flexBaseline2 = data.flex2;
      }

      const flexDelta1 = this.flexBaseline1 !== null && data.flex1 !== undefined ? Math.abs(data.flex1 - this.flexBaseline1) : 0;
      const flexDelta2 = this.flexBaseline2 !== null && data.flex2 !== undefined ? Math.abs(data.flex2 - this.flexBaseline2) : 0;
      const flexAvgDelta = (flexDelta1 + flexDelta2) / 2;

      // Extract or dynamically compute telemetry metrics from the ESP32's native fields
      const rawAdc = data.rawAdc ?? data.adc ?? flexAvgDelta ?? 0;
      const flexPercent = data.flexPercent ?? data.flex ?? Math.min(100, Math.round((rawAdc / 300.0) * 100.0));
      const intensity = data.intensity ?? (flexPercent > 35 ? Math.round((flexPercent - 35) * 1.5) : 0);

      // Map motion state to activity indicator
      let activityVal = 10; // idle
      if (data.motion === 'MOVING' || data.motion === 'TURNING') activityVal = 45;
      else if (data.motion === 'HARD_BRAKING' || data.motion === 'HARD_ACCELERATION') activityVal = 70;
      else if (data.motion === 'POSSIBLE_CRASH' || data.motion === 'ROLLOVER') activityVal = 100;

      return {
        rawAdc: toFiniteNumber(rawAdc),
        flexPercent: toFiniteNumber(flexPercent),
        intensity: toFiniteNumber(Math.min(100, Math.max(0, intensity))),
        batteryLevel: toFiniteNumber(data.batteryLevel ?? data.battery ?? 95),
        heartRate: toFiniteNumber(data.heartRate ?? data.hr ?? data.heart_rate),
        temperature: toFiniteNumber(data.temperature ?? data.temp ?? data.tempC),
        emg: toFiniteNumber(data.emg ?? data.gsrChange),
        activityLevel: toFiniteNumber(data.activityLevel ?? data.activity ?? data.mpu6050 ?? activityVal),
        spo2: toFiniteNumber(data.spo2),
        gsr: toFiniteNumber(data.gsr),
        gsrChange: toFiniteNumber(data.gsrChange),
        pitch: toFiniteNumber(data.pitch),
        roll: toFiniteNumber(data.roll),
        motion: typeof data.motion === 'string' ? data.motion : undefined,
      };
    } catch {
      return null;
    }
  }

  async readBatteryLevel(): Promise<number | null> {
    if (!this.connectedDevice) {
      return null;
    }
    try {
      const char = await this.connectedDevice.readCharacteristicForService(
        MATERNALINK_SERVICE_UUID,
        BATTERY_CHARACTERISTIC_UUID
      );
      if (!char.value) {
        return null;
      }
      const level = parseInt(decodeBleValue(char.value), 10);
      return isNaN(level) ? null : level;
    } catch {
      return null;
    }
  }

  getConnectedDevice(): Device | null {
    return this.connectedDevice;
  }

  isConnected(): boolean {
    return this.connectedDevice !== null;
  }

  async disconnect(): Promise<void> {
    this.flexBaseline1 = null;
    this.flexBaseline2 = null;
    this.telemetrySubscription?.remove();
    this.telemetrySubscription = null;
    this.disconnectSubscription?.remove();
    this.disconnectSubscription = null;

    if (this.connectedDevice) {
      try {
        await this.connectedDevice.cancelConnection();
      } catch {
        // Device may already be disconnected
      }
      this.connectedDevice = null;
      this.onConnectionChange?.(false);
    }
  }

  destroy(): void {
    this.stopScan();
    this.disconnect();
    this.manager?.destroy();
  }
}

export const bluetoothService = new BluetoothService();
export default bluetoothService;
