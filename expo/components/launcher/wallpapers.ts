import type { ThemeId } from "@/lib/personalization";

// Bundled with the app: the head unit has no network on the road.
export const WALLPAPERS: Partial<Record<ThemeId, number>> = {
  onda: require("../../assets/wallpaper-onda.jpg"),
  lamina: require("../../assets/wallpaper-lamina.jpg"),
  colmeia: require("../../assets/wallpaper-colmeia.jpg"),
  seda: require("../../assets/wallpaper-seda.jpg"),
  brasa: require("../../assets/wallpaper-brasa.jpg"),
  ambar: require("../../assets/wallpaper-ambar.jpg"),
  aurora: require("../../assets/wallpaper-aurora.jpg"),
  violeta: require("../../assets/wallpaper-violeta.jpg"),
};

// Small copies for the tiles where a theme is chosen: opening that screen decodes eight small pictures, not eight
// full-screen ones, on a slow head unit.
export const WALLPAPER_THUMBS: Partial<Record<ThemeId, number>> = {
  onda: require("../../assets/wallpaper-onda-thumb.jpg"),
  lamina: require("../../assets/wallpaper-lamina-thumb.jpg"),
  colmeia: require("../../assets/wallpaper-colmeia-thumb.jpg"),
  seda: require("../../assets/wallpaper-seda-thumb.jpg"),
  brasa: require("../../assets/wallpaper-brasa-thumb.jpg"),
  ambar: require("../../assets/wallpaper-ambar-thumb.jpg"),
  aurora: require("../../assets/wallpaper-aurora-thumb.jpg"),
  violeta: require("../../assets/wallpaper-violeta-thumb.jpg"),
};

// The same wallpapers for the light mode: the light of each one turned into ink on a pale ground.
export const WALLPAPERS_LIGHT: Partial<Record<ThemeId, number>> = {
  onda: require("../../assets/wallpaper-onda-claro.jpg"),
  lamina: require("../../assets/wallpaper-lamina-claro.jpg"),
  colmeia: require("../../assets/wallpaper-colmeia-claro.jpg"),
  seda: require("../../assets/wallpaper-seda-claro.jpg"),
  brasa: require("../../assets/wallpaper-brasa-claro.jpg"),
  ambar: require("../../assets/wallpaper-ambar-claro.jpg"),
  aurora: require("../../assets/wallpaper-aurora-claro.jpg"),
  violeta: require("../../assets/wallpaper-violeta-claro.jpg"),
};

export const WALLPAPER_THUMBS_LIGHT: Partial<Record<ThemeId, number>> = {
  onda: require("../../assets/wallpaper-onda-claro-thumb.jpg"),
  lamina: require("../../assets/wallpaper-lamina-claro-thumb.jpg"),
  colmeia: require("../../assets/wallpaper-colmeia-claro-thumb.jpg"),
  seda: require("../../assets/wallpaper-seda-claro-thumb.jpg"),
  brasa: require("../../assets/wallpaper-brasa-claro-thumb.jpg"),
  ambar: require("../../assets/wallpaper-ambar-claro-thumb.jpg"),
  aurora: require("../../assets/wallpaper-aurora-claro-thumb.jpg"),
  violeta: require("../../assets/wallpaper-violeta-claro-thumb.jpg"),
};
