import { Platform } from "react-native";
import { requireOptionalNativeModule } from "expo";

type NativeEqualizer = {
  apply: (enabled: boolean, levels: number[], bass: number) => boolean;
  release: () => boolean;
};

const native = Platform.OS === "android"
  ? requireOptionalNativeModule<NativeEqualizer>("AudioEqualizer")
  : null;

export function applyEqualizer(enabled: boolean, levels: number[], bass: number): boolean {
  if (!native) return false;
  try {
    return native.apply(enabled, levels, bass);
  } catch {
    return false;
  }
}

export function releaseEqualizer(): void {
  try { native?.release(); } catch { /* Older builds may not include the native module. */ }
}
