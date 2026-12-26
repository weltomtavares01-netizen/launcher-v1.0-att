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
