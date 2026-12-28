// The nine places on the home screen and what each one opens, kept free of React so the rules can be tested.
import type { SFSymbol } from "expo-symbols";

export type BuiltinId = "music" | "video" | "carplay" | "bluetooth" | "folders" | "radio" | "equalizer" | "navigation" | "settings" | "apps";

export type AppRef = { packageName: string; label: string };

export type Slot =
  /** `target` is the installed app the owner linked to it: the shortcut keeps its own icon and name and opens that app. */
  | { kind: "builtin"; id: BuiltinId; target?: AppRef }
  | { kind: "app"; packageName: string; label: string }
  | { kind: "empty" };

/** `find` lists whole words of an installed app's name: the shortcut opens the one app that carries any of them. */
export const BUILTINS: Record<BuiltinId, { label: string; icon: SFSymbol; android?: string; find?: string[] }> = {
  music: { label: "Música", icon: "music.note" },
  video: { label: "Vídeo", icon: "video", find: ["video", "videos", "video player", "vlc", "mx player", "filmes", "movies"] },
  carplay: {
    label: "CarPlay",
    icon: "car",
    find: ["carplay", "zlink", "zlink5", "tlink", "tlink5", "carlink", "autokit", "speedplay", "carbitlink", "android auto"],
  },
  bluetooth: { label: "Bluetooth", icon: "dot.radiowaves.left.and.right", android: "bluetooth" },
  folders: {
    label: "Pastas",
    icon: "folder",
    find: ["arquivos", "ficheiros", "files", "file manager", "filemanager", "file explorer", "explorer"],
  },
  radio: { label: "Rádio", icon: "dot.radiowaves.left.and.right", android: "radio", find: ["radio", "fm"] },
  equalizer: { label: "Equalizador", icon: "slider.horizontal.3", android: "equalizer", find: ["equalizador", "equalizer", "eq", "dsp"] },
  navigation: { label: "Navegação", icon: "location", android: "navigation" },
  settings: { label: "Ajustes", icon: "gearshape" },
  apps: { label: "Aplicativos", icon: "square.grid.2x2" },
};

export const BUILTIN_IDS = Object.keys(BUILTINS) as BuiltinId[];
/** What a place can be changed to: everything but the app list, which has its own fixed place. */
export const CHOOSABLE_IDS = BUILTIN_IDS.filter((id) => id !== "apps");
export const SLOT_COUNT = 9;
/** The last place always opens the app list and cannot be replaced. */
export const APPS_INDEX = SLOT_COUNT - 1;

const builtin = (id: BuiltinId): Slot => ({ kind: "builtin", id });
const empty: Slot = { kind: "empty" };

export const DEFAULT_SLOTS: Slot[] = [
  builtin("music"),
  builtin("video"),
  builtin("carplay"),
  builtin("bluetooth"),
  builtin("folders"),
  builtin("radio"),
  builtin("equalizer"),
  builtin("settings"),
  builtin("apps"),
];

/** The defaults when the eighth place was still empty: a screen still saved as these moves to the current defaults. */
const SECOND_DEFAULTS: Slot[] = DEFAULT_SLOTS.map((slot, at) => (at === 7 ? empty : slot));

/** The defaults of the first version: a screen still saved as these moves to the current defaults. */
const FIRST_DEFAULTS: Slot[] = [
  builtin("music"),
  builtin("folders"),
  builtin("navigation"),
  empty,
  empty,
  builtin("bluetooth"),
  empty,
  builtin("settings"),
  builtin("apps"),
];

const same = (a: Slot, b: Slot) =>
  a.kind === b.kind &&
  (a.kind !== "builtin" || (a.id === (b as typeof a).id && a.target?.packageName === (b as typeof a).target?.packageName)) &&
  (a.kind !== "app" || a.packageName === (b as typeof a).packageName);

export const isFixed = (index: number) => index === APPS_INDEX;
export const isDefaultSlot = (slots: Slot[], index: number) => same(slots[index] ?? empty, DEFAULT_SLOTS[index] ?? empty);
export const slotLabel = (slot: Slot) => (slot.kind === "builtin" ? BUILTINS[slot.id].label : slot.kind === "app" ? slot.label : "Adicionar");

/** Puts something in a place. Null for the fixed app-list place, and for a second app list elsewhere. */
export function assign(slots: Slot[], index: number, slot: Slot): Slot[] | null {
  if (index < 0 || index >= slots.length || isFixed(index)) return null;
  if (slot.kind === "builtin" && slot.id === "apps") return null;
  return slots.map((current, at) => (at === index ? slot : current));
}

/**
 * Links an installed app to a place. A launcher shortcut keeps its icon and name and only opens the chosen app;
 * a place with no shortcut of its own (empty, or an app added from the list) shows the app itself.
 */
export function replaceApp(slots: Slot[], index: number, app: AppRef): Slot[] | null {
  const current = slots[index];
  const { packageName, label } = app;
  return assign(slots, index, current?.kind === "builtin" ? { kind: "builtin", id: current.id, target: { packageName, label } } : { kind: "app", packageName, label });
}

/**
 * For a screen saved before shortcuts kept their look: an app that had taken the place of a default shortcut
 * becomes that shortcut again, still opening the app.
 */
export function keepOriginalLooks(slots: Slot[]): Slot[] {
  return slots.map((slot, at) => {
    // Those screens were saved under the defaults of their time.
    const original = SECOND_DEFAULTS[at];
    if (slot.kind !== "app" || original?.kind !== "builtin" || isFixed(at)) return slot;
    return { kind: "builtin", id: original.id, target: { packageName: slot.packageName, label: slot.label } };
  });
}

/** Adds an app to the first empty place. An app already on the screen keeps its place; null when the screen is full. */
export function addApp(slots: Slot[], app: { packageName: string; label: string }): { slots: Slot[]; index: number; added: boolean } | null {
  const present = slots.findIndex((slot) => slot.kind === "app" && slot.packageName === app.packageName);
  if (present >= 0) return { slots, index: present, added: false };
  const free = slots.findIndex((slot) => slot.kind === "empty");
  if (free < 0) return null;
  return { slots: slots.map((slot, at) => (at === free ? { kind: "app", ...app } : slot)), index: free, added: true };
}

/** Saved places, or the defaults when what was saved is not a full, usable screen. The app list is put back in its fixed place. */
export function restoreSlots(raw: unknown): Slot[] {
  if (!Array.isArray(raw) || raw.length !== SLOT_COUNT) return DEFAULT_SLOTS;
  const slots: Slot[] = [];
  // Duplicar tela was removed: its shortcut becomes Ajustes, or an empty place on a screen that already has Ajustes.
  const hasSettings = raw.some((item) => item?.kind === "builtin" && item.id === "settings");
  for (const item of raw) {
    if (item?.kind === "empty") slots.push(empty);
    else if (item?.kind === "builtin" && item.id === "split") slots.push(hasSettings ? empty : builtin("settings"));
    else if (item?.kind === "builtin" && BUILTIN_IDS.includes(item.id)) {
      const target = item.target;
      slots.push(
        typeof target?.packageName === "string" && typeof target?.label === "string" && item.id !== "apps"
          ? { kind: "builtin", id: item.id, target: { packageName: target.packageName, label: target.label } }
          : builtin(item.id),
      );
    }
    else if (item?.kind === "app" && typeof item.packageName === "string" && typeof item.label === "string") {
      slots.push({ kind: "app", packageName: item.packageName, label: item.label });
    } else return DEFAULT_SLOTS;
  }
  if ([FIRST_DEFAULTS, SECOND_DEFAULTS].some((old) => slots.every((slot, at) => same(slot, old[at]!)))) return DEFAULT_SLOTS;
  return slots.map((slot, at) => (isFixed(at) ? builtin("apps") : slot.kind === "builtin" && slot.id === "apps" ? empty : slot));
}

const plain = (text: string) =>
  ` ${text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;

/** Installed apps whose name carries one of the words, as whole words and without regard to accents or case. */
/** Prefer the head unit's own video player when its installed-app label identifies it clearly. */
export function preferredVideoApp<T extends { label: string }>(apps: T[]): T | null {
  const matches = matchApps(apps, BUILTINS.video.find ?? []);
  const nativeNames = [
    "video",
    "videos",
    "video player",
    "reprodutor de video",
    "player de video",
    "filmes",
    "movies",
  ];
  const exact = matches.filter((app) => nativeNames.includes(plain(app.label).trim()));
  if (exact.length === 1) return exact[0]!;
  if (exact.length > 1) return null;
  return matches.length === 1 ? matches[0]! : null;
}

export function matchApps<T extends { label: string }>(apps: T[], words: string[]): T[] {
  return apps.filter((app) => {
    const label = plain(app.label);
    return words.some((word) => label.includes(` ${word} `));
  });
}
