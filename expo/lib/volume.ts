// The media volume of the Android device itself, the one its volume keys change, so the strip on the home
// screen raises and lowers whatever is playing, from this launcher or from another app.
import { NativeModules, Platform } from "react-native";
import type * as VolumeModule from "react-native-volume-manager";

import { stepVolume, VOLUME_MAX, volumeFraction, volumeStep } from "./player-queue";

const Manager: typeof VolumeModule.VolumeManager | null =
  Platform.OS === "android" && NativeModules.VolumeManager ? require("react-native-volume-manager").VolumeManager : null;

/** False in Quick view, on iOS and in an Android build made before the device volume was added. */
export const systemVolumeAvailable = Manager !== null;

/** The device's media volume as one of the steps shown, or null when it cannot be read. */
export async function readSystemVolume(): Promise<number | null> {
  if (!Manager) return null;
  try {
    return volumeStep((await Manager.getVolume()).volume);
  } catch {
    return null;
  }
}

/**
 * One press of − or +: moves the device's media volume by one of its own levels and shows Android's volume bar,
 * as its volume keys do. Returns the step the device ended on, or null when it could not be changed.
 */
export async function stepSystemVolume(delta: number): Promise<number | null> {
  if (!Manager) return null;
  try {
    const before = (await Manager.getVolume()).volume;
    let step = volumeStep(before);
    let now = before;
    // A device with fewer levels than the steps shown needs more than one step to reach its next level.
    for (let tries = 0; tries < 4; tries += 1) {
      step = stepVolume(step, delta);
      await Manager.setVolume(volumeFraction(step), { type: "music", showUI: false, playSound: false });
      now = (await Manager.getVolume()).volume;
      if (now !== before || step === 0 || step === VOLUME_MAX) break;
    }
    return volumeStep(now);
  } catch {
    return null;
  }
}

/** Sets the device media volume directly, including instant mute and restore. */
export async function setSystemVolume(step: number): Promise<number | null> {
  if (!Manager) return null;
  try {
    const target = Math.min(VOLUME_MAX, Math.max(0, Math.round(step)));
    await Manager.setVolume(volumeFraction(target), { type: "music", showUI: false, playSound: false });
    return volumeStep((await Manager.getVolume()).volume);
  } catch {
    return null;
  }
}

/** Calls back with the step when the volume is changed outside the launcher: the keys, the knob, another app. */
export function onSystemVolume(changed: (step: number) => void): () => void {
  if (!Manager) return () => {};
  try {
    const subscription = Manager.addVolumeListener((result) => changed(volumeStep(result.volume)));
    return () => subscription.remove();
  } catch {
    return () => {};
  }
}
