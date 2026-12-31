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
    foreground: "#eceff2",
    card: c.card,
    cardForeground: "#eceff2",
    primary: c.primary,
    primaryForeground: c.background,
    secondary: c.secondary,
    secondaryForeground: "#eceff2",
    muted: c.secondary,
    mutedForeground: c.mutedForeground,
    destructive: "#e8847c",
    destructiveForeground: c.background,
    border: c.border,
    input: c.secondary,
  };
}

/** A softer light appearance: gentle gray surfaces reduce glare while keeping strong, readable text. */
// Both modes keep surfaces near neutral and accents muted: the look is quiet, and only the accent tells themes apart.
function lightColors(c: { background: string; card: string; secondary: string; border: string; primary: string; mutedForeground: string }): ThemeColors {
  const background = "#e8eaed";
  const card = "#eff1f3";
  const secondary = "#dfe2e6";
  const border = "#cfd4da";
  return {
    background,
    foreground: "#14181d",
    card,
    cardForeground: "#14181d",
    primary: c.primary,
    primaryForeground: "#ffffff",
    secondary,
    secondaryForeground: "#14181d",
    muted: secondary,
    mutedForeground: "#4d5762",
    destructive: "#9c332d",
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
    colors: colors({ background: "#06080b", card: "#0e1217", secondary: "#161b22", border: "#232a33", primary: "#9db8d6", mutedForeground: "#8e99a6" }),
    light: lightColors({ background: "#eef2f7", card: "#ffffff", secondary: "#dde5ef", border: "#c3cfdd", primary: "#2a5a8f", mutedForeground: "#4d5c6e" }),
  },
  {
    id: "lamina",
    name: "Lâmina",
    wallpaper: true,
    colors: colors({ background: "#050709", card: "#0c1015", secondary: "#141920", border: "#20272f", primary: "#8fb0d4", mutedForeground: "#8a95a2" }),
    light: lightColors({ background: "#eef2f8", card: "#ffffff", secondary: "#dbe4f1", border: "#c0cde0", primary: "#24558f", mutedForeground: "#4c5a6d" }),
  },
  {
    id: "colmeia",
    name: "Grafite",
    wallpaper: true,
    colors: colors({ background: "#08090a", card: "#111315", secondary: "#1a1c1f", border: "#282b30", primary: "#d4d8dd", mutedForeground: "#969ba3" }),
    light: lightColors({ background: "#f0f1f3", card: "#ffffff", secondary: "#e0e3e7", border: "#c6cbd2", primary: "#2b3037", mutedForeground: "#555c66" }),
  },
  {
    id: "seda",
    name: "Aço",
    wallpaper: true,
    colors: colors({ background: "#06080a", card: "#0f1318", secondary: "#181d24", border: "#272e37", primary: "#b4c0d0", mutedForeground: "#929ba8" }),
    light: lightColors({ background: "#eef1f5", card: "#ffffff", secondary: "#dde3eb", border: "#c3ccd8", primary: "#3d516b", mutedForeground: "#505c6c" }),
  },
  {
    id: "brasa",
    name: "Brasa",
    wallpaper: true,
    colors: colors({ background: "#080606", card: "#131010", secondary: "#1d1817", border: "#2e2624", primary: "#e09a7c", mutedForeground: "#a39a97" }),
    light: lightColors({ background: "#f7f1ee", card: "#ffffff", secondary: "#eedfd9", border: "#dcc6bd", primary: "#94452a", mutedForeground: "#6b5852" }),
  },
  {
    id: "ambar",
    name: "Âmbar",
    wallpaper: true,
    colors: colors({ background: "#080705", card: "#13110d", secondary: "#1d1a14", border: "#2e2920", primary: "#dcb682", mutedForeground: "#a29c91" }),
    light: lightColors({ background: "#f7f3ea", card: "#ffffff", secondary: "#ede3d0", border: "#d9cbb0", primary: "#75521c", mutedForeground: "#665b48" }),
  },
  {
    id: "aurora",
    name: "Aurora",
    wallpaper: true,
    colors: colors({ background: "#050807", card: "#0d1312", secondary: "#151d1b", border: "#222d2a", primary: "#8ccdb9", mutedForeground: "#91a09c" }),
    light: lightColors({ background: "#edf5f2", card: "#ffffff", secondary: "#d9e9e4", border: "#bdd4cd", primary: "#1f6654", mutedForeground: "#4a5f59" }),
  },
  {
    id: "violeta",
    name: "Violeta",
    wallpaper: true,
    colors: colors({ background: "#07060a", card: "#100f15", secondary: "#19171f", border: "#292632", primary: "#b6a8dc", mutedForeground: "#9c98a8" }),
    light: lightColors({ background: "#f1eff8", card: "#ffffff", secondary: "#e2def1", border: "#cac4e0", primary: "#5a47a3", mutedForeground: "#595470" }),
  },
  {
    id: "carbono",
    name: "Carbono",
    wallpaper: true,
    colors: colors({ background: "#050708", card: "#0f1316", secondary: "#181d21", border: "#293036", primary: "#a9b6c2", mutedForeground: "#929ca6" }),
    light: lightColors({ background: "#eef2f6", card: "#ffffff", secondary: "#dce3e9", border: "#c8d1da", primary: "#41566a", mutedForeground: "#4b5b6b" }),
  },
  {
    id: "titanio",
    name: "Titânio",
    wallpaper: true,
    colors: colors({ background: "#06090c", card: "#10161d", secondary: "#1a222b", border: "#29333e", primary: "#a3bed6", mutedForeground: "#909dab" }),
    light: lightColors({ background: "#edf3f9", card: "#ffffff", secondary: "#dce6f0", border: "#c3d1df", primary: "#33587a", mutedForeground: "#4d5d6e" }),
  },
  {
    id: "noturno",
    name: "Noturno",
    wallpaper: true,
    colors: colors({ background: "#04070a", card: "#0c1319", secondary: "#141d25", border: "#222d37", primary: "#86bcd6", mutedForeground: "#8b9ba6" }),
    light: lightColors({ background: "#edf6fa", card: "#ffffff", secondary: "#dcebf1", border: "#bfd5e0", primary: "#1f6480", mutedForeground: "#4c6571" }),
  },
  {
    id: "pista",
    name: "Pista",
    wallpaper: true,
    colors: colors({ background: "#060606", card: "#121110", secondary: "#1c1a18", border: "#2d2926", primary: "#e08f7c", mutedForeground: "#a29a95" }),
    light: lightColors({ background: "#f8f1ed", card: "#ffffff", secondary: "#ecdfd9", border: "#d9c8bf", primary: "#91473a", mutedForeground: "#6a5a53" }),
  },
  {
    id: "noite",
    name: "Noite lisa",
    wallpaper: false,
    colors: colors({ background: "#0b0f15", card: "#131921", secondary: "#1b222c", border: "#262f3a", primary: "#a4bcd6", mutedForeground: "#929da9" }),
    light: lightColors({ background: "#e9eef5", card: "#ffffff", secondary: "#d8e1ec", border: "#bfccdc", primary: "#2c5a8a", mutedForeground: "#4d5c6e" }),
  },
  {
    id: "preto",
    name: "Preto liso",
    wallpaper: false,
    colors: colors({ background: "#000000", card: "#0b0c0d", secondary: "#151719", border: "#24272b", primary: "#dfe3e7", mutedForeground: "#959aa1" }),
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
  { id: "drive", name: "Drive", note: "Painel automotivo com atalhos e player" },
  { id: "gps", name: "Nexor Drive GPS", note: "Mapa integrado com localização e mapas offline" },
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
export type LauncherFontId = "inter" | "rajdhani" | "orbitron" | "exo2" | "spaceGrotesk" | "montserrat";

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
export type Personalization = { brand: string | null; vehicle: string; vehicleModel: string; vehicleGeneration: string; theme: ThemeId; mode: Mode; layout: LayoutId; buttonColor: ButtonColorId; wallpaperColor: WallpaperColorId; photo: string | null; photoOn: boolean; fontFamily: LauncherFontId; fontScale: number; gpsEnabled: boolean };

export const DEFAULT_PERSONALIZATION: Personalization = { brand: "renault", vehicle: "LOGAN", vehicleModel: "Logan", vehicleGeneration: "2011–2013", theme: "colmeia", mode: "escuro", layout: "classico", buttonColor: "tema", wallpaperColor: "tema", photo: null, photoOn: false, fontFamily: "inter", fontScale: 1, gpsEnabled: false };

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
    fontFamily: ["inter", "rajdhani", "orbitron", "exo2", "spaceGrotesk", "montserrat"].includes(String(saved.fontFamily)) ? (saved.fontFamily as LauncherFontId) : DEFAULT_PERSONALIZATION.fontFamily,
    fontScale: typeof saved.fontScale === "number" && Number.isFinite(saved.fontScale) ? Math.max(0.85, Math.min(1.2, saved.fontScale)) : DEFAULT_PERSONALIZATION.fontScale,
    gpsEnabled: saved.gpsEnabled === true,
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
