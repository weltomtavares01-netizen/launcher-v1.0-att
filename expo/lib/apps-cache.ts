// The installed apps as they were last read, kept so the home screen has its icons at once on the next start
// while Android is asked again in the background. Kept free of React so the rules can be tested.
import type { InstalledApp } from "./launcher";

/** What was saved, without anything damaged: an entry needs its package and its name. */
export function restoreApps(raw: unknown): InstalledApp[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item): InstalledApp[] => {
    if (!item || typeof item !== "object") return [];
    const { packageName, label, icon } = item as Record<string, unknown>;
    if (typeof packageName !== "string" || !packageName || typeof label !== "string" || !label) return [];
    return [{ packageName, label, icon: typeof icon === "string" && icon ? icon : undefined }];
  });
}

/** Changes when an app is added, removed, renamed or gets another icon, and only then. */
export function appsSignature(apps: InstalledApp[]): string {
  return apps.map((app) => `${app.packageName}|${app.label}|${app.icon ?? ""}`).join("\n");
}
