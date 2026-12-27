import { requireOptionalNativeModule } from "expo-modules-core";

export type NativeDeviceProfile = {
  manufacturer: string;
  model: string;
  device: string;
  hardware: string;
  supportedAbis: string[];
  androidSdk: number;
  totalRamMb: number;
  availableRamMb: number;
  memoryClassMb: number;
  largeMemoryClassMb: number;
  systemLowRamDevice: boolean;
  lowRamProfile: boolean;
  screenWidthPx: number;
  screenHeightPx: number;
  density: number;
};

type DeviceProfileNativeModule = {
  getProfile(): NativeDeviceProfile;
};

const nativeModule = requireOptionalNativeModule<DeviceProfileNativeModule>("NexorDeviceProfile");

/**
 * Reads the actual Android hardware profile instead of assuming that all Android 13
 * head units have the same CPU ABI, memory budget or display density.
 */
export function getNativeDeviceProfile(): NativeDeviceProfile | null {
  if (!nativeModule) return null;
  try {
    return nativeModule.getProfile();
  } catch {
    return null;
  }
}
