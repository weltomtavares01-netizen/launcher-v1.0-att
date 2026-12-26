import { requireOptionalNativeModule } from "expo";
import type * as AudioModule from "expo-audio";
import { Platform } from "react-native";

/** Null in an Android or iOS build made before sound was added. */
export const Audio: typeof AudioModule | null =
  Platform.OS === "web" || requireOptionalNativeModule("ExpoAudio") ? require("expo-audio") : null;
