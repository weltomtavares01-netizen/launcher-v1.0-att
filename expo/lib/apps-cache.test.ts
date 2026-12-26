import { expect, test } from "bun:test";

import { appsSignature, restoreApps } from "./apps-cache";

const radio = { packageName: "com.radio", label: "Rádio", icon: "file:///cache/icons/com.radio.png" };

test("the saved apps come back as they were", () => {
  expect(restoreApps(JSON.parse(JSON.stringify([radio, { packageName: "com.video", label: "Vídeo" }])))).toEqual([
    radio,
    { packageName: "com.video", label: "Vídeo", icon: undefined },
  ]);
});

test("a damaged save gives no apps, and damaged entries are left out", () => {
  expect(restoreApps(null)).toEqual([]);
  expect(restoreApps("apps")).toEqual([]);
  expect(restoreApps([radio, { label: "Sem pacote" }, 7, { packageName: "com.x", label: "" }])).toEqual([radio]);
});

test("the screen is only redrawn when the list really changed", () => {
  expect(appsSignature([radio])).toBe(appsSignature([{ ...radio }]));
  expect(appsSignature([radio])).not.toBe(appsSignature([{ ...radio, label: "Rádio FM" }]));
  expect(appsSignature([radio])).not.toBe(appsSignature([]));
});
