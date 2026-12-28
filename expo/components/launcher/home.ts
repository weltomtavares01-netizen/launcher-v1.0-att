import type { ViewStyle } from "react-native";

import type { Brand } from "@/lib/brands";
import type { InstalledApp } from "@/lib/launcher";
import type { Slot } from "@/lib/shortcuts";
import type { Music } from "@/lib/use-music";

/**
 * What every home screen layout is given. The layouts are drawn again only when one of these changes, so the
 * functions must stay the same between renders: opening a panel or a menu leaves the home screen as it is.
 */
export type HomeProps = {
  hidden: boolean;
  /** Draw a frozen, non-interactive snapshot for personalization. */
  staticPreview?: boolean;
  /** The panel's width, sideways. */
  width: number;
  time: string;
  date: string;
  brand: Brand | null;
  vehicle: string;
  music: Music;
  art: string | null;
  onBrokenCover: (uri: string) => void;
  slots: Slot[];
  apps: Map<string, InstalledApp>;
  /** Over a wallpaper, what lets it show through the surfaces. */
  cardStyle: ViewStyle | undefined;
  /** The light mode is in use: the day and night button shows what it changes to. */
  light: boolean;
  onToggleMode: () => void;
  /** Opens the live quick-customization panel above HOME. */
  onCustomize: () => void;
  offerDefault: boolean;
  onSetDefault: () => void;
  onPlay: () => void;
  onPlayer: () => void;
  onOpenSlot: (slot: Slot, index: number) => void;
  onHoldSlot: (slot: Slot, index: number) => void;
};
