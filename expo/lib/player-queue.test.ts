import { expect, test } from "bun:test";

import { cycleRepeat, currentTrack, initialPlayer, next, previous, stepVolume, toggleShuffle, volumeFraction, volumeStep } from "./player-queue";

test("previous restarts the track after three seconds, otherwise goes back one", () => {
  const playing = { ...initialPlayer(4), cursor: 2 };
  expect(previous({ ...playing, position: 12 })).toMatchObject({ cursor: 2, position: 0 });
  expect(previous({ ...playing, position: 2 })).toMatchObject({ cursor: 1, position: 0 });
});

test("the queue stops at its end with repeat off, wraps with repeat all, replays with repeat one", () => {
  const last = { ...initialPlayer(4), cursor: 3, position: 200, playing: true };
  expect(next(last, "ended")).toMatchObject({ cursor: 3, playing: false });
  expect(next({ ...last, repeat: "all" }, "ended")).toMatchObject({ cursor: 0, playing: true });
  expect(next({ ...last, cursor: 1, repeat: "one" }, "ended")).toMatchObject({ cursor: 1, position: 0, playing: true });
  expect(next({ ...last, cursor: 1, repeat: "one" }, "manual")).toMatchObject({ cursor: 2 });
});

test("shuffle keeps the current track and plays every track once", () => {
  const state = { ...initialPlayer(5), cursor: 3 };
  const shuffled = toggleShuffle(state, () => 0.42);
  expect(currentTrack(shuffled)).toBe(3);
  expect([...shuffled.order].sort()).toEqual([0, 1, 2, 3, 4]);
  expect(currentTrack(toggleShuffle(shuffled))).toBe(3);
});

test("repeat cycles off, all, one", () => {
  expect([cycleRepeat("off"), cycleRepeat("all"), cycleRepeat("one")]).toEqual(["all", "one", "off"]);
});

test("volume stays between 0 and 30", () => {
  expect(stepVolume(30, 1)).toBe(30);
  expect(stepVolume(0, -1)).toBe(0);
  expect(stepVolume(12, 1)).toBe(13);
});

import { startQueue } from "./player-queue";

test("a queue starts on the chosen track, and shuffle keeps that track first", () => {
  const plain = startQueue(5, 3, false, "all");
  expect(currentTrack(plain)).toBe(3);
  expect(plain.repeat).toBe("all");
  const shuffled = startQueue(5, 3, true, "off", () => 0.5);
  expect(currentTrack(shuffled)).toBe(3);
  expect([...shuffled.order].sort()).toEqual([0, 1, 2, 3, 4]);
});

test("the device's media volume is shown on the same 0 to 30 steps", () => {
  expect(volumeStep(0)).toBe(0);
  expect(volumeStep(1)).toBe(30);
  expect(volumeStep(0.4)).toBe(12);
});

test("a step asked of the device lands on that step, and the ends are silence and full volume", () => {
  expect(volumeFraction(0)).toBe(0);
  expect(volumeFraction(30)).toBe(1);
  // A device with 30 levels rounds the asked volume down to a level: step 13 must give level 13.
  expect(Math.floor(volumeFraction(13) * 30)).toBe(13);
  // On a device with 15 levels, two steps up from level 6 reach level 7.
  expect(Math.floor(volumeFraction(14) * 15)).toBe(7);
});
