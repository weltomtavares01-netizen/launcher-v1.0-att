// What the owner chooses for the look of the home screen: the maker's mark, the vehicle's name and the theme.
// Kept free of React so the rules can be tested.
import { BRANDS } from "./brands";

export type ThemeColors = {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  /** Present only when the owner explicitly selects a custom home-button color. */
  customButtons?: boolean;
};

function colors(c: { background: string; card: string; secondary: string; border: string; primary: string; mutedForeground: string }): ThemeColors {
  return {
    background: c.background,
    foreground: "#f2f6fa",
    card: c.card,
    cardForeground: "#f2f6fa",
    primary: c.primary,
    primaryForeground: c.background,
    secondary: c.secondary,
    secondaryForeground: "#f2f6fa",
    muted: c.secondary,
    mutedForeground: c.mutedForeground,
    destructive: "#ff6961",
    destructiveForeground: c.background,
    border: c.border,
    input: c.secondary,
  };
}

/** A softer light appearance: gentle gray surfaces reduce glare while keeping strong, readable text. */
function lightColors(c: { background: string; card: string; secondary: string; border: string; primary: string; mutedForeground: string }): ThemeColors {
  const background = "#e5e7eb";
  const card = "#e9ebee";
  const secondary = "#dce1e6";
  const border = "#c7cdd4";
  return {
    background,
    foreground: "#10151b",
    card,
    cardForeground: "#10151b",
    primary: c.primary,
    primaryForeground: "#ffffff",
    secondary,
    secondaryForeground: "#10151b",
    muted: secondary,
    mutedForeground: "#4b5662",
    destructive: "#a52a24",
    destructiveForeground: "#ffffff",
    border,
    input: secondary,
  };
}

/**
 * Each theme carries a procedural-wallpaper flag and two sets of colors: `colors` for dark mode and `light`
 * for day mode. Procedural backgrounds are drawn in `ProceduralWallpaper.tsx`, without bundled image files.
 */
export const THEMES = [
  {
    id: "onda",
    name: "Onda azul",
    wallpaper: true,
    colors: colors({ background: "#05080d", card: "#0d1520", secondary: "#162131", border: "#243349", primary: "#8dbcf2", mutedForeground: "#93a4b8" }),
    light: lightColors({ background: "#eef2f7", card: "#ffffff", secondary: "#dde5ef", border: "#c3cfdd", primary: "#1d5fa8", mutedForeground: "#4d5c6e" }),
  },
  {
    id: "lamina",
    name: "Lâmina",
    wallpaper: true,
    colors: colors({ background: "#04060a", card: "#0b1018", secondary: "#141b26", border: "#202b3a", primary: "#5aa8ff", mutedForeground: "#8c9aad" }),
    light: lightColors({ background: "#eef2f8", card: "#ffffff", secondary: "#dbe4f1", border: "#c0cde0", primary: "#0f58b3", mutedForeground: "#4c5a6d" }),
  },
  {
    id: "colmeia",
    name: "Grafite",
    wallpaper: true,
    colors: colors({ background: "#08090b", card: "#121417", secondary: "#1c1f24", border: "#2c3138", primary: "#d6dce4", mutedForeground: "#9aa1ab" }),
    light: lightColors({ background: "#f0f1f3", card: "#ffffff", secondary: "#e0e3e7", border: "#c6cbd2", primary: "#2b323b", mutedForeground: "#555c66" }),
  },
  {
    id: "seda",
    name: "Aço",
    wallpaper: true,
    colors: colors({ background: "#05070b", card: "#0e131b", secondary: "#18202c", border: "#283446", primary: "#b9c8de", mutedForeground: "#94a1b4" }),
    light: lightColors({ background: "#eef1f5", card: "#ffffff", secondary: "#dde3eb", border: "#c3ccd8", primary: "#3c5475", mutedForeground: "#505c6c" }),
  },
  {
    id: "brasa",
    name: "Brasa",
    wallpaper: true,
    colors: colors({ background: "#080505", card: "#150d0c", secondary: "#211513", border: "#38231f", primary: "#ff8a5c", mutedForeground: "#b09c97" }),
    light: lightColors({ background: "#f7f1ee", card: "#ffffff", secondary: "#eedfd9", border: "#dcc6bd", primary: "#a83a14", mutedForeground: "#6b5852" }),
  },
  {
    id: "ambar",
    name: "Âmbar",
    wallpaper: true,
    colors: colors({ background: "#080604", card: "#15110b", secondary: "#211a11", border: "#382c1c", primary: "#f2b765", mutedForeground: "#aca08f" }),
    light: lightColors({ background: "#f7f3ea", card: "#ffffff", secondary: "#ede3d0", border: "#d9cbb0", primary: "#7d5108", mutedForeground: "#665b48" }),
  },
  {
    id: "aurora",
    name: "Aurora",
    wallpaper: true,
    colors: colors({ background: "#030807", card: "#0b1513", secondary: "#13211e", border: "#203833", primary: "#6fe0c2", mutedForeground: "#92aaa4" }),
    light: lightColors({ background: "#edf5f2", card: "#ffffff", secondary: "#d9e9e4", border: "#bdd4cd", primary: "#0b6a52", mutedForeground: "#4a5f59" }),
  },
  {
    id: "violeta",
    name: "Violeta",
    wallpaper: true,
    colors: colors({ background: "#06050b", card: "#100e1a", secondary: "#191628", border: "#2b2644", primary: "#b9a2ff", mutedForeground: "#a09bb5" }),
    light: lightColors({ background: "#f1eff8", card: "#ffffff", secondary: "#e2def1", border: "#cac4e0", primary: "#5b3fc4", mutedForeground: "#595470" }),
  },
  {
    id: "carbono",
    name: "Carbono",
    wallpaper: true,
    colors: colors({ background: "#030609", card: "#10171e", secondary: "#1a242e", border: "#303d49", primary: "#a7bacd", mutedForeground: "#94a4b5" }),
    light: lightColors({ background: "#eef2f6", card: "#ffffff", secondary: "#dce3e9", border: "#c8d1da", primary: "#435c75", mutedForeground: "#4b5b6b" }),
  },
  {
    id: "titanio",
    name: "Titânio",
    wallpaper: true,
    colors: colors({ background: "#05090f", card: "#101b29", secondary: "#1b2a3d", border: "#2b4058", primary: "#9bc9f2", mutedForeground: "#91a8c0" }),
    light: lightColors({ background: "#edf3f9", card: "#ffffff", secondary: "#dce6f0", border: "#c3d1df", primary: "#315d86", mutedForeground: "#4d5d6e" }),
  },
  {
    id: "noturno",
    name: "Noturno",
    wallpaper: true,
    colors: colors({ background: "#02070c", card: "#0b1721", secondary: "#132431", border: "#233949", primary: "#61c7f2", mutedForeground: "#88a7b9" }),
    light: lightColors({ background: "#edf6fa", card: "#ffffff", secondary: "#dcebf1", border: "#bfd5e0", primary: "#176c91", mutedForeground: "#4c6571" }),
  },
  {
    id: "pista",
    name: "Pista",
    wallpaper: true,
    colors: colors({ background: "#050505", card: "#15110f", secondary: "#211a17", border: "#3c3029", primary: "#ff7055", mutedForeground: "#ad9b92" }),
    light: lightColors({ background: "#f8f1ed", card: "#ffffff", secondary: "#ecdfd9", border: "#d9c8bf", primary: "#a43e2a", mutedForeground: "#6a5a53" }),
  },
  {
    id: "noite",
    name: "Noite lisa",
    wallpaper: false,
    colors: colors({ background: "#0b121c", card: "#141e2c", secondary: "#1c293b", border: "#263448", primary: "#9cc3ee", mutedForeground: "#93a4b8" }),
    light: lightColors({ background: "#e9eef5", card: "#ffffff", secondary: "#d8e1ec", border: "#bfccdc", primary: "#245f9e", mutedForeground: "#4d5c6e" }),
  },
  {
    id: "preto",
    name: "Preto liso",
    wallpaper: false,
    colors: colors({ background: "#000000", card: "#0c0d0f", secondary: "#17191c", border: "#26292e", primary: "#e3e7ec", mutedForeground: "#979da6" }),
    light: lightColors({ background: "#ffffff", card: "#f3f4f6", secondary: "#e5e7ea", border: "#cdd1d6", primary: "#15181c", mutedForeground: "#555b63" }),
  },
] as const;

export type Theme = (typeof THEMES)[number];
export type ThemeId = Theme["id"];

/** The ways the home screen is arranged. All stay: the owner switches between them. */
export const LAYOUTS = [
  { id: "classico", name: "Clássico", note: "Relógio e player à esquerda, atalhos em grade" },
  { id: "console", name: "Console", note: "Player grande no centro, atalhos em barra" },
  { id: "minimo", name: "Minimalista", note: "Relógio grande, música em uma linha, atalhos em barra" },
  { id: "painel", name: "Painel", note: "Barra lateral, atalhos em blocos, estilo CarPlay" },
  { id: "vertice", name: "Vértice", note: "Atalhos em destaque e central de música vertical" },
  { id: "drive", name: "Nexor Drive", note: "Painel automotivo com atalhos em grade e player lateral" },
] as const;

export type LayoutId = (typeof LAYOUTS)[number]["id"];

/** Dark is the look by night; light is for the day, when a dark screen is hard to read in the sun. */
export type Mode = "escuro" | "claro";

/** Accent colors for the home-screen buttons. "tema" keeps the wallpaper/theme's original accent. */
export const BUTTON_COLORS = [
  { id: "tema", name: "Padrão", color: null, foreground: null },
  { id: "azul", name: "Azul", color: "#1769D2", foreground: "#FFFFFF" },
  { id: "vermelho", name: "Vermelho", color: "#C62836", foreground: "#FFFFFF" },
  { id: "verde", name: "Verde", color: "#177A43", foreground: "#FFFFFF" },
  { id: "roxo", name: "Roxo", color: "#6941C6", foreground: "#FFFFFF" },
  { id: "laranja", name: "Laranja", color: "#B84A0E", foreground: "#FFFFFF" },
  { id: "rosa", name: "Rosa", color: "#B42368", foreground: "#FFFFFF" },
  { id: "ciano", name: "Ciano", color: "#087E8B", foreground: "#FFFFFF" },
  { id: "branco", name: "Branco", color: "#E7EAF0", foreground: "#171B22" },
] as const;

export type ButtonColorId = (typeof BUTTON_COLORS)[number]["id"];

/** Optional accent colors for the procedural wallpaper. "tema" keeps each wallpaper's signature color. */
export const WALLPAPER_COLORS = [
  { id: "tema", name: "Original", color: null },
  { id: "azul", name: "Azul", color: "#55AFFF" },
  { id: "ciano", name: "Ciano", color: "#45D2DC" },
  { id: "verde", name: "Verde", color: "#43D3A7" },
  { id: "roxo", name: "Violeta", color: "#AD8BFF" },
  { id: "vermelho", name: "Rubi", color: "#FF665D" },
  { id: "ambar", name: "Âmbar", color: "#F4BD70" },
  { id: "rosa", name: "Rosa", color: "#EF91C5" },
  { id: "prata", name: "Prata", color: "#C1D1E2" },
] as const;

export type WallpaperColorId = (typeof WALLPAPER_COLORS)[number]["id"];

/** Android system font families: no font files or extra runtime downloads are required. */
export type LauncherFontId = "sans-serif" | "sans-serif-medium" | "sans-serif-condensed" | "sans-serif-light" | "serif" | "monospace";

const THEME_WALLPAPER_ACCENTS: Record<ThemeId, string> = {
  onda: "#55AFFF",
  lamina: "#5EA8F4",
  colmeia: "#AFC2D7",
  seda: "#86B8F2",
  brasa: "#FF5549",
  ambar: "#F5BD70",
  aurora: "#40DAB0",
  violeta: "#B58AFF",
  carbono: "#AFC2D7",
  titanio: "#98C7F0",
  noturno: "#55C4EF",
  pista: "#FF6656",
  noite: "#7AAEDB",
  preto: "#D5DFEA",
};

/** Resolves the selected accent without changing the theme's background or its signature when set to Original. */
export function wallpaperColorOf(theme: ThemeId, id: WallpaperColorId): string {
  const selected = WALLPAPER_COLORS.find((choice) => choice.id === id);
  return selected?.color ?? THEME_WALLPAPER_ACCENTS[theme];
}

/** The colors of a theme in the mode in use. */
export function colorsOf(theme: Theme, mode: Mode): ThemeColors {
  return mode === "claro" ? theme.light : theme.colors;
}

/** Applies the saved button accent without changing the rest of the selected theme. */
export function colorsWithButtonColor(colors: ThemeColors, id: ButtonColorId): ThemeColors {
  const selected = BUTTON_COLORS.find((choice) => choice.id === id);
  if (!selected || selected.id === "tema") return colors;
  return { ...colors, primary: selected.color, primaryForeground: selected.foreground, customButtons: true };
}

/** What the day and night button on the home screen changes to. */
export function otherMode(mode: Mode): Mode {
  return mode === "claro" ? "escuro" : "claro";
}

/**
 * `brand` is null when the owner wants no mark beside the name. `photo` is the owner's own picture, kept on the
 * device; while `photoOn` it takes the place of the theme's wallpaper, and the theme still gives the colors.
 */
export type Personalization = { brand: string | null; vehicle: string; vehicleModel: string; vehicleGeneration: string; theme: ThemeId; mode: Mode; layout: LayoutId; buttonColor: ButtonColorId; wallpaperColor: WallpaperColorId; photo: string | null; photoOn: boolean; fontFamily: LauncherFontId; fontScale: number };

export const DEFAULT_PERSONALIZATION: Personalization = { brand: "renault", vehicle: "LOGAN", vehicleModel: "Logan", vehicleGeneration: "2011–2013", theme: "colmeia", mode: "escuro", layout: "classico", buttonColor: "tema", wallpaperColor: "tema", photo: null, photoOn: false, fontFamily: "sans-serif", fontScale: 1 };

/** The owner's picture is the background only while there is one and it is switched on. */
export function showsPhoto(look: Pick<Personalization, "photo" | "photoOn">): boolean {
  return look.photoOn && !!look.photo;
}

export const VEHICLE_MAX = 18;

/** The name as it is shown: capitals, single spaces, no more than fits beside the mark. */
export function cleanVehicle(text: string): string {
  return text.replace(/\s+/g, " ").trim().toUpperCase().slice(0, VEHICLE_MAX).trim();
}

export function themeOf(id: string): Theme {
  return THEMES.find((theme) => theme.id === id) ?? THEMES.find((theme) => theme.id === DEFAULT_PERSONALIZATION.theme)!;
}

export function brandOf(id: string | null) {
  return BRANDS.find((brand) => brand.id === id) ?? null;
}

/** What was saved, with anything unknown or damaged replaced by the default for that choice alone. */
export function restorePersonalization(raw: unknown): Personalization {
  if (!raw || typeof raw !== "object") return DEFAULT_PERSONALIZATION;
  const saved = raw as Record<string, unknown>;
  const photo = typeof saved.photo === "string" && saved.photo ? saved.photo : null;
  return {
    brand: saved.brand === null ? null : typeof saved.brand === "string" && brandOf(saved.brand) ? saved.brand : DEFAULT_PERSONALIZATION.brand,
    vehicle: typeof saved.vehicle === "string" ? cleanVehicle(saved.vehicle) : DEFAULT_PERSONALIZATION.vehicle,
    vehicleModel: typeof saved.vehicleModel === "string" ? saved.vehicleModel : DEFAULT_PERSONALIZATION.vehicleModel,
    vehicleGeneration: typeof saved.vehicleGeneration === "string" ? saved.vehicleGeneration : DEFAULT_PERSONALIZATION.vehicleGeneration,
    theme: THEMES.some((theme) => theme.id === saved.theme) ? (saved.theme as ThemeId) : DEFAULT_PERSONALIZATION.theme,
    mode: saved.mode === "claro" ? "claro" : "escuro",
    layout: saved.layout === "mylink" || saved.layout === "chevrolet" ? "drive" : LAYOUTS.some((layout) => layout.id === saved.layout) ? (saved.layout as LayoutId) : DEFAULT_PERSONALIZATION.layout,
    buttonColor: BUTTON_COLORS.some((choice) => choice.id === saved.buttonColor) ? (saved.buttonColor as ButtonColorId) : DEFAULT_PERSONALIZATION.buttonColor,
    wallpaperColor: WALLPAPER_COLORS.some((choice) => choice.id === saved.wallpaperColor) ? (saved.wallpaperColor as WallpaperColorId) : DEFAULT_PERSONALIZATION.wallpaperColor,
    photo,
    photoOn: photo !== null && saved.photoOn === true,
    fontFamily: ["sans-serif", "sans-serif-medium", "sans-serif-condensed", "sans-serif-light", "serif", "monospace"].includes(String(saved.fontFamily)) ? (saved.fontFamily as LauncherFontId) : DEFAULT_PERSONALIZATION.fontFamily,
    fontScale: typeof saved.fontScale === "number" && Number.isFinite(saved.fontScale) ? Math.max(0.85, Math.min(1.2, saved.fontScale)) : DEFAULT_PERSONALIZATION.fontScale,
  };
}

/** "#0b121c" as the "11 18 28" channels the style sheet's color variables take. */
export function channels(hex: string): string {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16)).join(" ");
}

/** A theme color let through by `opacity`, for surfaces that sit on a wallpaper. */
export function withAlpha(hex: string, opacity: number): string {
  return `${hex}${Math.round(opacity * 255).toString(16).padStart(2, "0")}`;
}
