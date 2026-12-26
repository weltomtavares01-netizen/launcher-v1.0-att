import { expect, test } from "bun:test";

import { ERRAND_MS, leavingOnErrand, onErrand, startErrand } from "./away";

test("leaving for the folder picker or a settings screen comes back where it was", () => {
  startErrand(1000);
  expect(leavingOnErrand(1400)).toBe(true);
});

test("any other leaving, the HOME button included, goes back to the start", () => {
  expect(leavingOnErrand(5000)).toBe(false);
  expect(onErrand(null, 5000)).toBe(false);
});

test("an errand counts once, and not when the screen never opened", () => {
  startErrand(1000);
  expect(leavingOnErrand(1200)).toBe(true);
  expect(leavingOnErrand(1300)).toBe(false);
  startErrand(1000);
  expect(leavingOnErrand(1000 + ERRAND_MS + 1)).toBe(false);
});
