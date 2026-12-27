import { Image } from "expo-image";
import type { SFSymbol } from "expo-symbols";
import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import { NativeClock } from "./NativeClock";
import { BrandMark } from "./BrandMark";
import type { HomeProps } from "./home";
import { Progress } from "./Progress";
import { ShortcutGrid } from "./Shortcuts";
import { useScale } from "./scale";
import { Icon, ModeButton } from "./ui";
import { tick } from "@/lib/haptics";
import { trackTitle } from "@/lib/media-files";
import { VOLUME_MAX } from "@/lib/player-queue";
import { useThemeColors } from "@/lib/theme";

/**
 * Chevrolet-inspired factory infotainment layout: restrained graphite surfaces, cool-blue
 * highlights, a clear top status line, large rectangular app tiles and a dedicated media zone.
 * Uses the same slot callbacks and music state as every other home layout.
 */
export const HomeChevrolet = memo(function HomeChevrolet({
  hidden, staticPreview = false, width, time, date, brand, vehicle, music, art, onBrokenCover,
  slots, apps, cardStyle, light, onToggleMode, offerDefault, onSetDefault, onPlay, onPlayer,
  onOpenSlot, onHoldSlot,
}: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state: player, volume } = music;
  const idle = !track;
  const gap = s.px(16);
  const inset = s.px(20);
  const tileGap = s.px(12);
  const gridWidth = Math.max(s.px(420), width * 0.65);
  const labelSize = s.type(20, 11);
  const tileSize = Math.max(s.px(72), Math.min(s.px(112), (gridWidth - tileGap * 2) / 3 * 0.55));
  const cover = s.px(170);
  const key = s.tap(64);
  const repeatLabel = player.repeat === "off" ? "Repetição desligada" : player.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const control = (name: SFSymbol, label: string, action: () => void, disabled = false) => (
    <Pressable
      className="items-center justify-center active:opacity-60"
      style={{ width: key, height: key, opacity: disabled ? 0.35 : 1 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => { tick(); action(); }}
    >
      <Icon name={name} size={s.type(34, 19)} color={colors.foreground} />
    </Pressable>
  );

  return (
    <View className="flex-1" style={{ gap, display: hidden ? "none" : "flex" }}>
      <View className="flex-row items-center justify-between" style={{ minHeight: s.px(82), paddingHorizontal: s.px(8) }}>
        <View className="flex-row items-center" style={{ gap: s.px(24) }}>
          <NativeClock
            time={time}
            date={date}
            clockSize={s.px(58)}
            dateSize={s.type(17, 10)}
            clockColor={colors.foreground}
            dateColor={colors.mutedForeground}
            orientation="horizontal"
            horizontalGap={s.px(16)}
            height={s.px(72)}
          />
          <View style={{ width: 1, height: s.px(42), backgroundColor: colors.border }} />
          <View style={{ gap: s.px(3) }}>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(19, 11), letterSpacing: 1.4 }}>MY DRIVE</Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.7 }}>CENTRAL MULTIMÍDIA</Text>
          </View>
        </View>
        <View className="flex-row items-center" style={{ gap: s.px(22) }}>
          {offerDefault ? (
            <Pressable className="justify-center active:opacity-60" style={{ minHeight: 44 }} accessibilityRole="button" onPress={onSetDefault}>
              <Text className="font-medium text-primary" style={{ fontSize: s.type(17, 10) }}>Definir como tela inicial</Text>
            </Pressable>
          ) : null}
          <View className="flex-row items-center" style={{ gap: s.px(12) }}>
            <Icon name="bluetooth" size={s.type(22, 13)} color={colors.mutedForeground} />
            <Icon name="wifi" size={s.type(22, 13)} color={colors.mutedForeground} />
          </View>
          <ModeButton light={light} size={58} onPress={() => { tick(); onToggleMode(); }} />
          <BrandMark brand={brand} vehicle={vehicle} />
        </View>
      </View>

      <View style={{ height: 1, backgroundColor: colors.border, opacity: 0.8 }} />

      <View className="flex-1 flex-row" style={{ gap }}>
        <View className="flex-1 justify-center">
          <ShortcutGrid
            slots={slots}
            apps={apps}
            onOpen={onOpenSlot}
            onHold={onHoldSlot}
            box={tileSize}
            gap={tileGap}
            labelSize={labelSize}
            rectangular
          />
        </View>

        <View
          className="border-hairline border-border bg-card"
          style={[{ width: Math.max(s.px(300), width * 0.29), borderRadius: s.px(18), padding: inset, justifyContent: "space-between", overflow: "hidden" }, cardStyle]}
        >
          <View className="flex-row items-center justify-between">
            <Text className="text-muted-foreground" style={{ fontSize: s.type(15, 9), letterSpacing: 1.2 }}>ÁUDIO</Text>
            <Icon name="waveform" size={s.type(22, 13)} color={colors.primary} />
          </View>

          <Pressable className="flex-1 justify-center active:opacity-70" accessibilityRole="button" accessibilityLabel="Abrir reprodutor de música" onPress={() => { tick(); onPlayer(); }}>
            <View className="items-center justify-center self-center overflow-hidden bg-secondary" style={{ width: cover, height: cover, borderRadius: s.px(12), borderWidth: 1, borderColor: colors.border }}>
              {art ? (
                <Image source={{ uri: art }} contentFit="cover" style={{ width: "100%", height: "100%" }} accessibilityLabel="Capa da música" onError={() => onBrokenCover(art)} />
              ) : (
                <Icon name="music.note" size={s.type(64, 34)} color={colors.primary} />
              )}
            </View>
            <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(21, 12), textAlign: "center", marginTop: s.px(14) }}>
              {track ? trackTitle(track.name) : "Nenhuma música"}
            </Text>
            <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(15, 9), textAlign: "center", marginTop: s.px(5) }}>
              {track ? track.folderName : music.tracks.length ? "Toque para escolher uma faixa" : "Conecte seu pendrive"}
            </Text>
          </Pressable>

          <Progress frozen={staticPreview} />
          <View className="flex-row items-center justify-between">
            {control("backward.end.fill", "Faixa anterior", music.back, idle)}
            <Pressable
              className="items-center justify-center bg-primary active:opacity-80"
              style={{ width: s.tap(76), height: s.tap(76), borderRadius: s.tap(76) / 2 }}
              accessibilityRole="button"
              accessibilityLabel={player.playing ? "Pausar" : "Tocar"}
              onPress={onPlay}
            >
              <Icon name={player.playing ? "pause.fill" : "play.fill"} size={s.type(38, 21)} color={colors.primaryForeground} />
            </Pressable>
            {control("forward.end.fill", "Próxima faixa", music.skip, idle)}
          </View>
          <View className="flex-row items-center justify-between" style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: s.px(8) }}>
            {control("shuffle", "Aleatório", music.shuffle, false)}
            <Text className="text-muted-foreground" style={{ fontSize: s.type(13, 8) }}>VOLUME {volume}/{VOLUME_MAX}</Text>
            {control(player.repeat === "one" ? "repeat.1" : "repeat", repeatLabel, music.repeat, false)}
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between" style={{ minHeight: s.px(48), borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: s.px(8) }}>
        <View className="flex-row items-center" style={{ gap: s.px(10) }}>
          <Icon name="car.side" size={s.type(22, 13)} color={colors.mutedForeground} />
          <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.8 }}>PRONTO PARA DIRIGIR</Text>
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
