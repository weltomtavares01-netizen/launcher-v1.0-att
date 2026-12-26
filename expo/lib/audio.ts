import { requireOptionalNativeModule } from "expo";
import type * as AudioModule from "expo-audio";
import { Platform } from "react-native";

/** Whether the native audio package is part of this installation. */
export const soundAvailable: boolean =
  Platform.OS === "web" || !!requireOptionalNativeModule("ExpoAudio");

let loadedAudio: typeof AudioModule | null = null;

/**
 * Load expo-audio's JavaScript only when playback is requested.
 * The launcher can start and remain on HOME without initializing the audio stack.
 */
export function getAudioModule(): typeof AudioModule | null {
  if (!soundAvailable) return null;
  if (!loadedAudio) loadedAudio = require("expo-audio") as typeof AudioModule;
  return loadedAudio;
}
