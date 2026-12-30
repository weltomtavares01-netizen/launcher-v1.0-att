// Home-screen functions of Android: installed apps, opening them and the default launcher role.
import Constants from "expo-constants";
import { requireOptionalNativeModule } from "expo-modules-core";
import { Linking, Platform, TurboModuleRegistry } from "react-native";
import type * as KitModule from "react-native-launcher-kit";

const Kit: typeof KitModule | null =
  Platform.OS === "android" && TurboModuleRegistry?.get("LauncherKit") ? require("react-native-launcher-kit") : null;

// Reads both regular Android launcher activities and Android TV/automotive launcher activities.
const NexorApps = Platform.OS === "android"
  ? requireOptionalNativeModule<{ getApps: () => Promise<InstalledApp[]> }>("NexorInstalledApps")
  : null;

/** False in Quick view, on iOS and in an Android build made before the launcher functions were added. */
export const launcherAvailable = Kit !== null;

export type InstalledApp = { packageName: string; label: string; icon?: string };

const OWN_PACKAGE = Constants.expoConfig?.android?.package ?? "";

export async function listApps(): Promise<InstalledApp[]> {
  if (!Kit) return [];
  const apps = NexorApps ? await NexorApps.getApps() : await Kit.InstalledApps.getSortedApps();
  return apps
    .filter((app) => app.packageName && app.packageName !== OWN_PACKAGE)
    .map((app) => ({
      packageName: app.packageName,
      label: app.label || app.packageName,
      icon: app.icon ? (app.icon.startsWith("/") ? `file://${app.icon}` : app.icon) : undefined,
    }));
}

/**
 * Calls back when Android installs or removes an app, so the list is only read again when it changed.
 * Returns what stops the listening.
 */
export function onAppsChanged(changed: () => void): () => void {
  if (!Kit) return () => {};
  try {
    Kit.InstalledApps.startListeningForAppInstallations(() => changed());
    Kit.InstalledApps.startListeningForAppRemovals(() => changed());
  } catch {
    return () => {};
  }
  return () => {
    try {
      Kit.InstalledApps.stopListeningForAppInstallations();
      Kit.InstalledApps.stopListeningForAppRemovals();
    } catch {
      // Nothing was being listened to.
    }
  };
}

export function openApp(packageName: string): boolean {
  if (!Kit) return false;
  try {
    Kit.RNLauncherKitHelper.launchApplication(packageName);
    return true;
  } catch {
    return false;
  }
}

export async function isDefaultLauncher(): Promise<boolean> {
  if (!Kit || !OWN_PACKAGE) return false;
  try {
    return (await Kit.RNLauncherKitHelper.getDefaultLauncherPackageName()) === OWN_PACKAGE;
  } catch {
    return false;
  }
}

/** Opens the system's own prompt to choose the home app. */
export async function requestDefaultLauncher(): Promise<void> {
  if (!Kit) return;
  await Kit.RNLauncherKitHelper.requestDefaultLauncher();
}

/** Opens one of Android's own settings screens, such as `android.settings.HOME_SETTINGS`. */
export async function openSystemScreen(action: string): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  try {
    await Linking.sendIntent(action);
    return true;
  } catch {
    return false;
  }
}

/** Hands a `geo:` address to whichever navigation app the system has. */
export async function openNavigation(): Promise<boolean> {
  if (Platform.OS !== "android") return false;
  try {
    await Linking.openURL("geo:0,0");
    return true;
  } catch {
    return false;
  }
}
