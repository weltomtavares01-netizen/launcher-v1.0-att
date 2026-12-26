import { expect, test } from "bun:test";

import { BRANDS } from "./brands";
import { brandOf, channels, LAYOUTS, cleanVehicle, DEFAULT_PERSONALIZATION, restorePersonalization, showsPhoto, THEMES, themeOf, withAlpha } from "./personalization";

test("it starts with the Renault mark and the name LOGAN", () => {
  expect(brandOf(DEFAULT_PERSONALIZATION.brand)?.name).toBe("Renault");
  expect(DEFAULT_PERSONALIZATION.vehicle).toBe("LOGAN");
});

test("Chevrolet with ONIX can be chosen and comes back after a restart", () => {
  const saved = JSON.parse(JSON.stringify({ brand: "chevrolet", vehicle: "onix", theme: "colmeia" }));
  expect(restorePersonalization(saved)).toEqual({ brand: "chevrolet", vehicle: "ONIX", theme: "colmeia", layout: "classico", photo: null, photoOn: false });
  expect(BRANDS.find((brand) => brand.id === "chevrolet")?.models).toContain("ONIX");
});

test("a saved choice of no mark and no name is kept", () => {
  expect(restorePersonalization({ brand: null, vehicle: "", theme: "preto" })).toEqual({ brand: null, vehicle: "", theme: "preto", layout: "classico", photo: null, photoOn: false });
});

test("damaged or unknown saved values fall back one by one", () => {
  expect(restorePersonalization(null)).toEqual(DEFAULT_PERSONALIZATION);
  expect(restorePersonalization({ brand: "nenhuma", vehicle: 7, theme: "rosa" })).toEqual(DEFAULT_PERSONALIZATION);
  expect(restorePersonalization({ brand: "fiat", theme: "rosa" })).toEqual({ brand: "fiat", vehicle: "LOGAN", theme: "colmeia", layout: "classico", photo: null, photoOn: false });
});

test("the vehicle's name is shown in capitals, with single spaces and a length that fits", () => {
  expect(cleanVehicle("  c4   cactus ")).toBe("C4 CACTUS");
  expect(cleanVehicle("a".repeat(40))).toHaveLength(18);
});

test("every theme has its own colors, and an unknown theme falls back to the first", () => {
  expect(new Set(THEMES.map((theme) => theme.id)).size).toBe(THEMES.length);
  expect(themeOf("nada").id).toBe("colmeia");
  expect(channels("#0b121c")).toBe("11 18 28");
  expect(withAlpha("#0b121c", 0.5)).toBe("#0b121c80");
});

test("the home screen has three layouts: the classic one stays the default and the chosen one comes back after a restart", () => {
  expect(LAYOUTS.map((layout) => layout.id)).toEqual(["classico", "console", "minimo"]);
  expect(DEFAULT_PERSONALIZATION.layout).toBe("classico");
  // Saved before the second layout existed.
  expect(restorePersonalization({ brand: "fiat", vehicle: "UNO", theme: "preto" }).layout).toBe("classico");
  expect(restorePersonalization({ brand: "fiat", vehicle: "UNO", theme: "preto", layout: "console" }).layout).toBe("console");
  expect(restorePersonalization({ layout: "minimo" }).layout).toBe("minimo");
  expect(restorePersonalization({ layout: "outro" }).layout).toBe("classico");
});

test("the owner's photo takes the wallpaper's place only while there is one and it is switched on, and comes back after a restart", () => {
  expect(showsPhoto(DEFAULT_PERSONALIZATION)).toBe(false);
  const saved = restorePersonalization(JSON.parse(JSON.stringify({ theme: "aurora", photo: "file:///docs/wallpaper-1.jpg", photoOn: true })));
  expect(saved.photo).toBe("file:///docs/wallpaper-1.jpg");
  expect(saved.theme).toBe("aurora");
  expect(showsPhoto(saved)).toBe(true);
  // Switched off, the photo is kept for later and the theme's wallpaper shows.
  expect(showsPhoto({ ...saved, photoOn: false })).toBe(false);
  // Switched on with no photo, or with a damaged one, there is nothing to show.
  expect(restorePersonalization({ photoOn: true }).photoOn).toBe(false);
  expect(showsPhoto(restorePersonalization({ photo: 7, photoOn: true }))).toBe(false);
});

test("the new themes Brasa, Âmbar, Aurora and Violeta each come with a wallpaper", () => {
  for (const id of ["brasa", "ambar", "aurora", "violeta"]) expect(THEMES.find((theme) => theme.id === id)?.wallpaper).toBe(true);
});
