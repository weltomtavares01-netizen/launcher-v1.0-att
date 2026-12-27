import { Image } from "expo-image";
import type { SFSymbol } from "expo-symbols";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";
import { NativeClock } from "./NativeClock";
import { BrandMark } from "./BrandMark";
import type { HomeProps } from "./home";
import { Progress } from "./Progress";
import type { InstalledApp } from "@/lib/launcher";
import { BUILTINS, slotLabel, type Slot } from "@/lib/shortcuts";
import { useScale } from "./scale";
import { Icon, ModeButton } from "./ui";
import { tick } from "@/lib/haptics";
import { trackTitle } from "@/lib/media-files";
import { VOLUME_MAX } from "@/lib/player-queue";
import { useThemeColors } from "@/lib/theme";

type MyLinkTilesProps = {
  slots: Slot[];
  apps: Map<string, InstalledApp>;
  onOpen: (slot: Slot, index: number) => void;
  onHold: (slot: Slot, index: number) => void;
};

function MyLinkTiles({ slots, apps, onOpen, onHold }: MyLinkTilesProps) {
  const s = useScale();
  const colors = useThemeColors();
  return (
    <View className="flex-1" style={{ gap: s.px(9) }}>
      {[0, 1, 2].map((row) => (
        <View key={row} className="flex-1 flex-row" style={{ gap: s.px(9) }}>
          {slots.slice(row * 3, row * 3 + 3).map((slot, column) => {
            const index = row * 3 + column;
            const appIcon = slot.kind === "app" ? apps.get(slot.packageName)?.icon : undefined;
            const builtin = slot.kind === "builtin" ? BUILTINS[slot.id] : null;
            return (
              <Pressable
                key={index}
                className="flex-1 flex-row items-center bg-card active:opacity-65"
                style={{ minWidth: 0, borderRadius: s.px(12), borderWidth: 1, borderColor: colors.border, overflow: "hidden", paddingHorizontal: s.px(10), gap: s.px(9) }}
                accessibilityRole="button"
                accessibilityLabel={slotLabel(slot)}
                accessibilityHint={index === 8 ? "Atalho Aplicativos fixo" : "Segure para substituir o aplicativo"}
                onPress={() => onOpen(slot, index)}
                onLongPress={() => onHold(slot, index)}
              >
                <View style={{ width: s.px(4), alignSelf: "stretch", backgroundColor: "#D9272E" }} />
                <View className="items-center justify-center bg-secondary" style={{ width: s.px(50), height: s.px(50), borderRadius: s.px(10), overflow: "hidden" }}>
                  {appIcon ? (
                    <Image source={{ uri: appIcon }} contentFit="contain" cachePolicy="memory-disk" transition={0} style={{ width: s.px(36), height: s.px(36) }} />
                  ) : builtin ? (
                    <Icon name={builtin.icon} android={builtin.android} size={s.px(31)} color="#D9272E" />
                  ) : (
                    <Icon name={slot.kind === "empty" ? "plus" : "square.grid.2x2"} size={s.px(31)} color={colors.mutedForeground} />
                  )}
                </View>
                <View className="flex-1" style={{ minWidth: 0, gap: s.px(3) }}>
                  <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(17, 10) }}>{slotLabel(slot)}</Text>
                  <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(12, 8) }}>{slot.kind === "empty" ? "Adicionar atalho" : slot.kind === "builtin" && slot.target ? "Aplicativo personalizado" : "Toque para abrir"}</Text>
                </View>
                <Icon name="chevron.right" size={s.type(18, 10)} color={colors.mutedForeground} />
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}
/** Optional MyLink-inspired layout using Nexor's own slots, navigation and player actions. */
export const HomeMyLink = memo(function HomeMyLink({
  hidden, staticPreview = false, width, time, date, brand, vehicle, music, art, onBrokenCover,
  slots, apps, cardStyle, light, onToggleMode, offerDefault, onSetDefault, onPlay, onPlayer,
  onOpenSlot, onHoldSlot,
}: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state: player, volume } = music;
  const idle = !track;
  const gap = s.px(12);
  const inset = s.px(14);
  const cover = s.px(132);
  const key = s.tap(54);
  const repeatLabel = player.repeat === "off" ? "Repetição desligada" : player.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const control = (name: SFSymbol, label: string, action: () => void, disabled = false) => (
    <Pressable className="items-center justify-center active:opacity-60" style={{ width: key, height: key, opacity: disabled ? 0.35 : 1 }} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={() => { tick(); action(); }}>
      <Icon name={name} size={s.type(34, 19)} color={colors.foreground} />
    </Pressable>
  );
  return (
    <View className="flex-1" style={{ gap, display: hidden ? "none" : "flex" }}>
      <View className="flex-row items-center justify-between" style={{ minHeight: s.px(72), paddingHorizontal: s.px(8) }}>
        <View className="flex-row items-center" style={{ gap: s.px(24) }}>
          <NativeClock time={time} date={date} clockSize={s.px(58)} dateSize={s.type(17, 10)} clockColor={colors.foreground} dateColor={colors.mutedForeground} orientation="horizontal" horizontalGap={s.px(16)} height={s.px(72)} />
          <View style={{ width: 1, height: s.px(42), backgroundColor: colors.border }} />
          <View style={{ gap: s.px(3) }}>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(21, 12), letterSpacing: 1.8, color: colors.foreground }}>NEXOR</Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(13, 9), letterSpacing: 0.7 }}>CENTRAL MULTIMÍDIA</Text>
          </View>
        </View>
        <View className="flex-row items-center" style={{ gap: s.px(22) }}>
          {offerDefault ? <Pressable className="justify-center active:opacity-60" style={{ minHeight: 44 }} accessibilityRole="button" onPress={onSetDefault}><Text className="font-medium text-primary" style={{ fontSize: s.type(17, 10) }}>Definir como tela inicial</Text></Pressable> : null}
          <View className="flex-row items-center" style={{ gap: s.px(12) }}>
            <Icon name="antenna.radiowaves.left.and.right" size={s.type(22, 13)} color={colors.mutedForeground} />
            <Icon name="wifi" size={s.type(22, 13)} color={colors.mutedForeground} />
          </View>
          <ModeButton light={light} size={58} onPress={() => { tick(); onToggleMode(); }} />
          <BrandMark brand={brand} vehicle={vehicle} />
        </View>
      </View>
      <View style={{ height: 1, backgroundColor: "#D9272E", opacity: 0.9 }} />
      <View className="flex-1 flex-row" style={{ gap }}>
        <View className="flex-1 justify-center">
          <MyLinkTiles slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} />
        </View>
        <View className="border-hairline border-border bg-card" style={[{ width: Math.min(width * 0.34, Math.max(s.px(260), width * 0.28)), borderRadius: s.px(12), padding: inset, borderColor: "#D9272E", justifyContent: "space-between", overflow: "hidden" }, cardStyle]}>
          <View className="flex-row items-center justify-between">
            <Text className="text-muted-foreground" style={{ fontSize: s.type(15, 9), letterSpacing: 1.2 }}>REPRODUZINDO AGORA</Text>
            <Icon name="waveform" size={s.type(22, 13)} color="#D9272E" />
          </View>
          <Pressable className="flex-1 justify-center active:opacity-70" accessibilityRole="button" accessibilityLabel="Abrir reprodutor de música" onPress={() => { tick(); onPlayer(); }}>
            <View className="items-center justify-center self-center overflow-hidden bg-secondary" style={{ width: cover, height: cover, borderRadius: s.px(12), borderWidth: 1, borderColor: colors.border }}>
              {art ? <Image source={{ uri: art }} contentFit="cover" style={{ width: "100%", height: "100%" }} accessibilityLabel="Capa da música" onError={() => onBrokenCover(art)} /> : <Icon name="music.note" size={s.type(64, 34)} color={colors.primary} />}
            </View>
            <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(21, 12), textAlign: "center", marginTop: s.px(14) }}>{track ? trackTitle(track.name) : "Nenhuma música"}</Text>
            <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(15, 9), textAlign: "center", marginTop: s.px(5) }}>{track ? track.folderName : music.tracks.length ? "Toque para escolher uma faixa" : "Conecte seu pendrive"}</Text>
          </Pressable>
          <Progress frozen={staticPreview} />
          <View className="flex-row items-center justify-between">
            {control("backward.end.fill", "Faixa anterior", music.back, idle)}
            <Pressable className="items-center justify-center bg-primary active:opacity-80" style={{ width: s.tap(76), height: s.tap(76), borderRadius: s.px(12), borderWidth: 1, borderColor: "#D9272E" }} accessibilityRole="button" accessibilityLabel={player.playing ? "Pausar" : "Tocar"} onPress={onPlay}>
              <Icon name={player.playing ? "pause.fill" : "play.fill"} size={s.type(38, 21)} color="#FFFFFF" />
            </Pressable>
            {control("forward.end.fill", "Próxima faixa", music.skip, idle)}
          </View>
          <View className="flex-row items-center justify-between" style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: s.px(8) }}>
            {control("shuffle", "Aleatório", music.shuffle)}
            <Text className="text-muted-foreground" style={{ fontSize: s.type(13, 8) }}>VOLUME {volume}/{VOLUME_MAX}</Text>
            {control(player.repeat === "one" ? "repeat.1" : "repeat", repeatLabel, music.repeat)}
          </View>
        </View>
      </View>
      <View className="flex-row items-center justify-between" style={{ minHeight: s.px(42), borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: s.px(8) }}>
        <View className="flex-row items-center" style={{ gap: s.px(10) }}>
          <Icon name="car.side" size={s.type(22, 13)} color={colors.mutedForeground} />
          <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.8 }}>NEXOR · CENTRAL MULTIMÍDIA</Text>
        </View>
        <View className="flex-row items-center" style={{ gap: s.px(10) }}>
          {control("minus", "Diminuir volume", () => music.changeVolume(-1), volume === 0)}
          {control(volume === 0 ? "speaker.wave.2" : "speaker.slash", volume === 0 ? "Ativar som" : "Silenciar", music.toggleMute)}
          {control("plus", "Aumentar volume", () => music.changeVolume(1), volume === VOLUME_MAX)}
        </View>
      </View>
    </View>
  );
});
