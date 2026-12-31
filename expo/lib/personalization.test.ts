import { expect, test } from "bun:test";

import { BRANDS } from "./brands";
import { BUTTON_COLORS, WALLPAPER_COLORS, brandOf, channels, colorsOf, colorsWithButtonColor, otherMode, LAYOUTS, cleanVehicle, DEFAULT_PERSONALIZATION, restorePersonalization, showsPhoto, THEMES, themeOf, wallpaperColorOf, withAlpha } from "./personalization";

test("it starts with the Renault mark and the name LOGAN", () => {
  expect(brandOf(DEFAULT_PERSONALIZATION.brand)?.name).toBe("Renault");
  expect(DEFAULT_PERSONALIZATION.vehicle).toBe("LOGAN");
});

test("Chevrolet with ONIX can be chosen and comes back after a restart", () => {
  const saved = JSON.parse(JSON.stringify({ brand: "chevrolet", vehicle: "onix", theme: "colmeia" }));
  expect(restorePersonalization(saved)).toEqual({
    ...DEFAULT_PERSONALIZATION,
    brand: "chevrolet",
    vehicle: "ONIX",
    theme: "colmeia",
  });
  expect(BRANDS.find((brand) => brand.id === "chevrolet")?.models).toContain("ONIX");
});

test("a saved choice of no mark and no name is kept", () => {
  expect(restorePersonalization({ brand: null, vehicle: "", theme: "preto" })).toEqual({
    ...DEFAULT_PERSONALIZATION,
    brand: null,
    vehicle: "",
    theme: "preto",
  });
});

test("damaged or unknown saved values fall back one by one", () => {
  expect(restorePersonalization(null)).toEqual(DEFAULT_PERSONALIZATION);
  expect(restorePersonalization({ brand: "nenhuma", vehicle: 7, theme: "rosa" })).toEqual(DEFAULT_PERSONALIZATION);
  expect(restorePersonalization({ brand: "fiat", theme: "rosa" })).toEqual({
    ...DEFAULT_PERSONALIZATION,
    brand: "fiat",
  });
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

test("home button colors are saved, restored and safely fall back to the theme accent", () => {
  expect(DEFAULT_PERSONALIZATION.buttonColor).toBe("tema");
  expect(restorePersonalization({ ...DEFAULT_PERSONALIZATION, buttonColor: "azul" }).buttonColor).toBe("azul");
  expect(restorePersonalization({ buttonColor: "neon" }).buttonColor).toBe("tema");
  const base = colorsOf(themeOf("colmeia"), "escuro");
  expect(colorsWithButtonColor(base, "tema")).toBe(base);
  expect(colorsWithButtonColor(base, "tema").customButtons).toBeUndefined();
  expect(colorsWithButtonColor(base, "azul")).toMatchObject({ primary: "#1769D2", primaryForeground: "#FFFFFF", customButtons: true });
  expect(BUTTON_COLORS).toHaveLength(9);
});

test("all seven home layouts are kept, with classic as the default and the chosen one restored after a restart", () => {
  expect(LAYOUTS.map((layout) => layout.id)).toEqual(["classico", "console", "minimo", "painel", "vertice", "drive", "gps"]);
  expect(DEFAULT_PERSONALIZATION.layout).toBe("classico");
  // Saved before the second layout existed.
  expect(restorePersonalization({ brand: "fiat", vehicle: "UNO", theme: "preto" }).layout).toBe("classico");
  expect(restorePersonalization({ brand: "fiat", vehicle: "UNO", theme: "preto", layout: "console" }).layout).toBe("console");
  expect(restorePersonalization({ layout: "minimo" }).layout).toBe("minimo");
  expect(restorePersonalization({ layout: "painel" }).layout).toBe("painel");
  expect(restorePersonalization({ layout: "vertice" }).layout).toBe("vertice");
  expect(restorePersonalization({ layout: "drive" }).layout).toBe("drive");
  expect(restorePersonalization({ layout: "gps" }).layout).toBe("gps");
  // Older saved choices are migrated to the single remaining automotive layout.
  expect(restorePersonalization({ layout: "chevrolet" }).layout).toBe("drive");
  expect(restorePersonalization({ layout: "mylink" }).layout).toBe("drive");
  expect(restorePersonalization({ layout: "gps", gpsEnabled: true })).toMatchObject({ layout: "gps", gpsEnabled: true });
  expect(DEFAULT_PERSONALIZATION.gpsEnabled).toBe(false);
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

test("wallpaper accent is optional, independently saved and defaults to each theme's signature color", () => {
  expect(DEFAULT_PERSONALIZATION.wallpaperColor).toBe("tema");
  expect(restorePersonalization({ ...DEFAULT_PERSONALIZATION, wallpaperColor: "azul" }).wallpaperColor).toBe("azul");
  expect(restorePersonalization({ wallpaperColor: "neon" }).wallpaperColor).toBe("tema");
  expect(wallpaperColorOf("aurora", "tema")).toBe("#40DAB0");
  expect(wallpaperColorOf("aurora", "azul")).toBe("#55AFFF");
  expect(wallpaperColorOf("aurora", "roxo")).toBe("#AD8BFF");
  expect(WALLPAPER_COLORS).toHaveLength(9);
});

test("the original and new automotive themes all keep their own procedural wallpapers", () => {
  for (const id of ["onda", "lamina", "colmeia", "seda", "brasa", "ambar", "aurora", "violeta", "carbono", "titanio", "noturno", "pista"]) {
    expect(THEMES.find((theme) => theme.id === id)?.wallpaper).toBe(true);
  }
});

/** How far apart two colors are for the eye, from 1 (the same) to 21 (black on white). */
function contrast(a: string, b: string): number {
  const light = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((at) => {
      const v = parseInt(hex.slice(at, at + 2), 16) / 255;
      return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
    }) as [number, number, number];
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [light(a), light(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

test("it starts in the dark mode, the day button switches to the light mode and back, and the choice comes back after a restart", () => {
  expect(DEFAULT_PERSONALIZATION.mode).toBe("escuro");
  expect(otherMode("escuro")).toBe("claro");
  expect(otherMode("claro")).toBe("escuro");
  const saved = restorePersonalization(JSON.parse(JSON.stringify({ ...DEFAULT_PERSONALIZATION, theme: "brasa", mode: otherMode("escuro") })));
  expect(saved.mode).toBe("claro");
  expect(saved.theme).toBe("brasa");
  // Saved before the light mode existed, or damaged.
  expect(restorePersonalization({ theme: "brasa" }).mode).toBe("escuro");
  expect(restorePersonalization({ mode: "rosa" }).mode).toBe("escuro");
});

test("every custom button color keeps readable contrast", () => {
  for (const choice of BUTTON_COLORS) {
    if (choice.color && choice.foreground) expect(contrast(choice.color, choice.foreground)).toBeGreaterThan(4.5);
  }
});

test("every theme has a light mode with a pale ground and dark lettering that reads by day, and keeps its dark mode", () => {
  for (const theme of THEMES) {
    const light = colorsOf(theme, "claro");
    expect(colorsOf(theme, "escuro")).toBe(theme.colors);
    expect(contrast(light.background, "#ffffff")).toBeLessThan(1.25);
    for (const ground of [light.background, light.card, light.secondary]) {
      expect(contrast(light.foreground, ground)).toBeGreaterThan(12);
      expect(contrast(light.mutedForeground, ground)).toBeGreaterThan(4.5);
      expect(contrast(light.primary, ground)).toBeGreaterThan(4.5);
    }
    expect(contrast(light.primaryForeground, light.primary)).toBeGreaterThan(4.5);
  }
});
