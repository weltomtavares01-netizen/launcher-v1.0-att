import { expect, test } from "bun:test";

import { addApp, keepOriginalLooks, replaceApp, APPS_INDEX, assign, BUILTINS, DEFAULT_SLOTS, isDefaultSlot, matchApps, preferredVideoApp, restoreSlots, type Slot, slotLabel } from "./shortcuts";

const maps = { packageName: "com.google.android.apps.maps", label: "Maps" };
const app: Slot = { kind: "app", ...maps };
/** A screen with one empty place, the eighth. */
const gap = assign(DEFAULT_SLOTS, 7, { kind: "empty" })!;

test("the defaults are Música, Vídeo, CarPlay, Bluetooth, Pastas, Rádio, Equalizador and Ajustes, with Aplicativos last", () => {
  expect(DEFAULT_SLOTS.map(slotLabel)).toEqual(["Música", "Vídeo", "CarPlay", "Bluetooth", "Pastas", "Rádio", "Equalizador", "Ajustes", "Aplicativos"]);
});

test("every place can be replaced by an installed app, Música included", () => {
  for (let at = 0; at < APPS_INDEX; at++) expect(assign(DEFAULT_SLOTS, at, app)?.[at]).toEqual(app);
  const replaced = assign(DEFAULT_SLOTS, 0, app)!;
  expect(slotLabel(replaced[0]!)).toBe("Maps");
  expect(isDefaultSlot(replaced, 0)).toBe(false);
  expect(isDefaultSlot(replaced, 1)).toBe(true);
});

test("Aplicativos stays fixed: its place takes nothing else and no other place becomes the app list", () => {
  expect(assign(DEFAULT_SLOTS, APPS_INDEX, app)).toBeNull();
  expect(assign(DEFAULT_SLOTS, APPS_INDEX, { kind: "empty" })).toBeNull();
  expect(assign(DEFAULT_SLOTS, 2, { kind: "builtin", id: "apps" })).toBeNull();
});

test("an app from the list goes to the first empty place, once", () => {
  const first = addApp(gap, maps)!;
  expect(first.index).toBe(7);
  expect(first.added).toBe(true);
  const again = addApp(first.slots, maps)!;
  expect(again.added).toBe(false);
  expect(again.slots).toBe(first.slots);
});

test("a full screen takes no more apps", () => {
  expect(addApp(DEFAULT_SLOTS, maps)).toBeNull();
  expect(addApp(addApp(gap, maps)!.slots, { packageName: "p", label: "x" })).toBeNull();
});

test("saved places come back, and a damaged save falls back to the defaults", () => {
  const saved = assign(DEFAULT_SLOTS, 4, app)!;
  expect(restoreSlots(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  expect(restoreSlots([{ kind: "app" }])).toBe(DEFAULT_SLOTS);
  expect(restoreSlots("x")).toBe(DEFAULT_SLOTS);
});

test("a save from before Aplicativos was fixed gets it back in the last place", () => {
  const old: Slot[] = DEFAULT_SLOTS.map((slot, at) => (at === 3 ? { kind: "builtin", id: "apps" } : at === APPS_INDEX ? app : slot));
  const restored = restoreSlots(old);
  expect(restored[APPS_INDEX]).toEqual({ kind: "builtin", id: "apps" });
  expect(restored[3]).toEqual({ kind: "empty" });
});

test("a screen saved as the first version's defaults moves to the current defaults", () => {
  const first = ["music", "folders", "navigation", null, null, "bluetooth", null, "settings", "apps"].map((id) => (id ? { kind: "builtin", id } : { kind: "empty" }));
  expect(restoreSlots(first)).toBe(DEFAULT_SLOTS);
});

test("a screen saved with the eighth place empty and never changed gets Ajustes there", () => {
  expect(restoreSlots(JSON.parse(JSON.stringify(gap)))).toBe(DEFAULT_SLOTS);
  // A screen the owner had changed keeps its places.
  const changed = assign(gap, 4, app)!;
  expect(restoreSlots(JSON.parse(JSON.stringify(changed)))).toEqual(changed);
});

test("a default shortcut finds its app by whole words of the name, whatever the accents", () => {
  const installed = [{ label: "Rádio FM" }, { label: "Gestor de ficheiros" }, { label: "Equalizador" }, { label: "FMWhats" }, { label: "ZLINK5" }, { label: "Frequência" }];
  expect(matchApps(installed, BUILTINS.radio.find!)).toEqual([{ label: "Rádio FM" }]);
  expect(matchApps(installed, BUILTINS.folders.find!)).toEqual([{ label: "Gestor de ficheiros" }]);
  expect(matchApps(installed, BUILTINS.equalizer.find!)).toEqual([{ label: "Equalizador" }]);
  expect(matchApps(installed, BUILTINS.carplay.find!)).toEqual([{ label: "ZLINK5" }]);
  // Vídeo has no player of its own in the launcher: it opens the device's video app.
  expect(matchApps([...installed, { label: "Vídeo" }, { label: "Música" }], BUILTINS.video.find!)).toEqual([{ label: "Vídeo" }]);
  expect(matchApps([{ label: "MX Player" }, { label: "Music Player" }], BUILTINS.video.find!)).toEqual([{ label: "MX Player" }]);
});

test("Vídeo prefers the multimedia's native player over third-party video apps", () => {
  const native = { packageName: "com.headunit.video", label: "Vídeo" };
  const vlc = { packageName: "org.videolan.vlc", label: "VLC" };
  const mx = { packageName: "com.mxtech.videoplayer", label: "MX Player" };
  expect(preferredVideoApp([vlc, native, mx])).toEqual(native);
  expect(preferredVideoApp([vlc])).toEqual(vlc);
  expect(preferredVideoApp([vlc, mx])).toBeNull();
});

test("replacing the app of a shortcut keeps its icon and name and changes only what it opens", () => {
  const vlc = { packageName: "org.videolan.vlc", label: "VLC" };
  const replaced = replaceApp(DEFAULT_SLOTS, 1, vlc)!;
  expect(replaced[1]).toEqual({ kind: "builtin", id: "video", target: vlc });
  expect(slotLabel(replaced[1]!)).toBe("Vídeo");
  expect(isDefaultSlot(replaced, 1)).toBe(false);
  expect(restoreSlots(JSON.parse(JSON.stringify(replaced)))).toEqual(replaced);
  // Replacing again keeps the shortcut and swaps the app.
  expect(replaceApp(replaced, 1, maps)![1]).toEqual({ kind: "builtin", id: "video", target: maps });
});

test("a place with no shortcut of its own shows the chosen app, and Aplicativos takes none", () => {
  expect(replaceApp(gap, 7, maps)![7]).toEqual(app);
  expect(replaceApp(DEFAULT_SLOTS, APPS_INDEX, maps)).toBeNull();
});

test("a screen saved before shortcuts kept their look gets the original shortcuts back, still opening the chosen apps", () => {
  const old = assign(assign(DEFAULT_SLOTS, 1, app)!, 7, app)!;
  const kept = keepOriginalLooks(old);
  expect(kept[1]).toEqual({ kind: "builtin", id: "video", target: maps });
  expect(kept[7]).toEqual(app);
});

test("Duplicar tela was removed: a saved shortcut to it becomes Ajustes, or an empty place when Ajustes is already there", () => {
  const withSplit = DEFAULT_SLOTS.map((slot, at) => (at === 7 ? { kind: "builtin", id: "split" } : slot));
  expect(restoreSlots(withSplit)).toEqual(DEFAULT_SLOTS);
  const moved = withSplit.map((slot, at) => (at === 2 ? { kind: "builtin", id: "split" } : at === 7 ? { kind: "builtin", id: "settings" } : slot));
  expect(restoreSlots(moved)[2]).toEqual({ kind: "empty" });
  expect(restoreSlots(moved)[7]).toEqual({ kind: "builtin", id: "settings" });
});
