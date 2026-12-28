import { Image } from "expo-image";
import { memo, useMemo, useState } from "react";
import { View, type LayoutChangeEvent, type ViewStyle } from "react-native";

import type { Brand } from "@/lib/brands";
import type { InstalledApp } from "@/lib/launcher";
import type { LayoutId, Mode, ThemeId } from "@/lib/personalization";
import type { Slot } from "@/lib/shortcuts";
import type { Music } from "@/lib/use-music";
import { ThemeColorsScope, type ThemeColors } from "@/lib/theme";
import { themeVarsOf } from "@/lib/theme-vars";

import { HomeClassic } from "./HomeClassic";
import { HomeConsole } from "./HomeConsole";
import { HomeDash } from "./HomeDash";
import { HomeDrive } from "./HomeDrive";
import { HomeMinimal } from "./HomeMinimal";
import { HomeVertex } from "./HomeVertex";
import type { HomeProps } from "./home";
import { ProceduralWallpaper } from "./ProceduralWallpaper";

export type HomePreviewFrame = {
  width: number;
  height: number;
  style: ViewStyle;
};

type Props = {
  layout: LayoutId;
  wallpaperTheme: ThemeId | null;
  photo: string | null;
  mode: Mode;
  wallpaperAccent: string;
  overlayColor?: string;
  /** The colors of the theme being previewed, which need not be the launcher's own yet. */
  colors: ThemeColors;
  frame: HomePreviewFrame;
  brand: Brand | null;
  vehicle: string;
  slots: Slot[];
  apps: Map<string, InstalledApp>;
  cardStyle: ViewStyle | undefined;
  light: boolean;
  offerDefault: boolean;
};

const NO_ACTION = () => {};
const NO_SLOT_ACTION = (_slot: Slot, _index: number) => {};

// A frozen fixture: the real HOME layout is reused, but the preview never subscribes to live playback.
const PREVIEW_MUSIC = {
  ready: true,
  roots: [],
  tracks: [],
  truncated: false,
  scanning: null,
  queue: [],
  state: { playing: false, shuffle: false, repeat: "off", cursor: 0, order: [], position: 0 },
  volume: 12,
  cover: null,
  track: undefined,
  soundAvailable: false,
  storageAvailable: false,
  playList: NO_ACTION,
  toggle: () => false,
  skip: NO_ACTION,
  back: NO_ACTION,
  shuffle: NO_ACTION,
  repeat: NO_ACTION,
  seek: NO_ACTION,
  changeVolume: NO_ACTION,
  toggleMute: NO_ACTION,
  addFolder: NO_ACTION,
  removeFolder: NO_ACTION,
  rescan: NO_ACTION,
} as unknown as Music;

const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

function frozenDate() {
  const now = new Date();
  const time = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
  const date = WEEKDAYS[now.getDay()] + ", " + now.getDate() + " de " + MONTHS[now.getMonth()];
  return { time, date };
}

function homeForLayout(layout: LayoutId) {
  if (layout === "drive") return HomeDrive;
  if (layout === "vertice") return HomeVertex;
  if (layout === "console") return HomeConsole;
  if (layout === "painel") return HomeDash;
  if (layout === "minimo") return HomeMinimal;
  return HomeClassic;
}

/** Draws the actual selected HOME layout on a frozen, non-interactive canvas. */
function StaticHomePreviewView({
  layout,
  wallpaperTheme,
  photo,
  mode,
  wallpaperAccent,
  overlayColor,
  colors,
  frame,
  brand,
  vehicle,
  slots,
  apps,
  cardStyle,
  light,
  offerDefault,
}: Props) {
  const themeVars = useMemo(() => themeVarsOf(colors), [colors]);
  const [stamp] = useState(frozenDate);
  const [canvas, setCanvas] = useState({ width: 0, height: 0 });
  const Home = homeForLayout(layout);
  const scale = canvas.width > 0 && canvas.height > 0
    ? Math.min(canvas.width / frame.width, canvas.height / frame.height)
    : 0;

  const onCanvasLayout = (event: LayoutChangeEvent) => {
    const width = event.nativeEvent.layout.width;
    const height = event.nativeEvent.layout.height;
    setCanvas((current) => current.width === width && current.height === height ? current : { width, height });
  };

  // Keep the real HOME component's props stable while only the wallpaper changes.
  // All five HOME layouts are memoized; stable props prevent them from rebuilding
  // their clocks, shortcuts and player preview for an image-only selection.
  const homeProps = useMemo<HomeProps>(() => ({
    hidden: false,
    staticPreview: true,
    width: frame.width,
    time: stamp.time,
    date: stamp.date,
    brand,
    vehicle,
    music: PREVIEW_MUSIC,
    art: null,
    onBrokenCover: NO_ACTION,
    slots,
    apps,
    cardStyle,
    light,
    onToggleMode: NO_ACTION,
    onCustomize: NO_ACTION,
    offerDefault,
    onSetDefault: NO_ACTION,
    onPlay: NO_ACTION,
    onPlayer: NO_ACTION,
    onOpenSlot: NO_SLOT_ACTION,
    onHoldSlot: NO_SLOT_ACTION,
  }), [frame.width, stamp.time, stamp.date, brand, vehicle, slots, apps, cardStyle, light, offerDefault]);

  return (
    <View
      pointerEvents="none"
      accessible
      accessibilityLabel={"Prévia estática do layout real " + layout}
      onLayout={onCanvasLayout}
      style={{
        width: "100%",
        aspectRatio: 16 / 9,
        overflow: "hidden",
        borderRadius: 9,
        borderWidth: 1,
        borderColor: colors.border,
        backgroundColor: colors.background,
      }}
    >
      {photo ? (
        <Image
          source={{ uri: photo }}
          contentFit="cover"
          cachePolicy="memory-disk"
          transition={0}
          style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
          accessible={false}
        />
      ) : wallpaperTheme ? <ProceduralWallpaper theme={wallpaperTheme} mode={mode} accentColor={wallpaperAccent} /> : null}
      {overlayColor ? (
        <View pointerEvents="none" style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: overlayColor }} />
      ) : null}
      {scale > 0 ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            width: frame.width,
            height: frame.height,
            left: (canvas.width - frame.width) / 2,
            top: (canvas.height - frame.height) / 2,
            transform: [{ scale }],
          }}
        >
          <ThemeColorsScope value={colors}>
            <View style={[frame.style, themeVars]}>
              <Home {...homeProps} />
            </View>
          </ThemeColorsScope>
        </View>
      ) : null}
    </View>
  );
}

export const StaticHomePreview = memo(StaticHomePreviewView);
