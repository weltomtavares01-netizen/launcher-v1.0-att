import { Image } from "expo-image";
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
 * Factory-inspired automotive dashboard: restrained graphite surfaces, a slim red accent,
 * a compact vehicle/time header, large touch targets and a dedicated media card.
 * Uses the same shortcut and playback actions as every other HOME layout.
 */
export const HomeChevrolet = memo(function HomeChevrolet({
  hidden, staticPreview = false, width, time, date, brand, vehicle, music, art,
  onBrokenCover, slots, apps, cardStyle, light, onToggleMode, offerDefault,
  onSetDefault, onPlay, onPlayer, onOpenSlot, onHoldSlot,
}: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { px, type, tap, side } = s;
  const { track, state: player, volume } = music;
  const idle = !track;
  const gap = px(22);
  const headerH = px(94);
  const footerH = tap(76);
  const availableH = px(720) - headerH - footerH - px(38);
  const leftW = (width - side * 2 - gap) * 0.59;
  const rightW = width - side * 2 - gap - leftW;
  const cellGap = px(16);
  const labelSize = type(21, 11);
  const cellW = (leftW - cellGap * 2) / 3;
  const cellH = (availableH - cellGap * 2) / 3;
  const iconBox = Math.max(px(42), Math.min(cellW * 0.72, cellH - labelSize * 1.4 - px(12)));
  const inset = px(22);
  const radius = px(22);
  const cover = Math.min(rightW * 0.38, availableH * 0.34);

  const command = (run: () => void) => () => {
    tick();
    run();
  };
  const playerLabel = track ? `Abrir o reprodutor: ${trackTitle(track.name)}` : "Abrir as músicas";
  const repeatLabel = player.repeat === "off" ? "Repetição desligada" : player.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";

  return (
    <View className="flex-1" style={{ gap: px(16), display: hidden ? "none" : "flex" }}>
      <View className="flex-row items-center justify-between" style={{ height: headerH, gap: px(20) }}>
        <View className="flex-row items-center" style={{ gap: px(22) }}>
          <View style={{ width: px(5), height: px(58), borderRadius: px(3), backgroundColor: light ? "#b3262d" : "#e0444b" }} />
          <View>
            <NativeClock time={time} date="" clockSize={px(62)} dateSize={0} clockColor={colors.foreground} dateColor={colors.mutedForeground} clockWeight="semibold" height={px(70)} />
            <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: type(18, 10), marginTop: px(-2) }}>{date}</Text>
          </View>
        </View>
        <View className="flex-row items-center" style={{ gap: px(22) }}>
          {offerDefault ? (
            <Pressable className="justify-center active:opacity-60" style={{ minHeight: tap(44) }} accessibilityRole="button" onPress={onSetDefault}>
              <Text className="font-medium text-primary" numberOfLines={1} style={{ fontSize: type(18, 10) }}>Definir como tela inicial</Text>
            </Pressable>
          ) : null}
          <ModeButton light={light} onPress={command(onToggleMode)} size={68} />
          <BrandMark brand={brand} vehicle={vehicle} />
        </View>
      </View>

      <View className="flex-1 flex-row" style={{ gap }}>
        <View className="flex-1">
          <ShortcutGrid slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} box={iconBox} gap={cellGap} labelSize={labelSize} rectangular />
        </View>

        <View className="border-hairline border-border bg-card" style={[{ width: rightW, borderRadius: radius, padding: inset, justifyContent: "space-between" }, cardStyle]}>
          <View className="flex-row items-center justify-between">
            <Text className="font-semibold text-muted-foreground" style={{ fontSize: type(18, 10), letterSpacing: 1.2 }}>REPRODUÇÃO</Text>
            <View style={{ width: px(8), height: px(8), borderRadius: px(4), backgroundColor: player.playing ? "#48b879" : colors.mutedForeground }} />
          </View>
          <Pressable className="items-center active:opacity-70" accessibilityRole="button" accessibilityLabel={playerLabel} onPress={command(onPlayer)} style={{ gap: px(12) }}>
            <View className="items-center justify-center overflow-hidden bg-secondary" style={{ width: cover, height: cover, maxWidth: "100%", aspectRatio: 1, borderRadius: px(14) }}>
              {art ? (
                <Image source={{ uri: art }} contentFit="cover" style={{ width: "100%", height: "100%" }} accessibilityLabel="Capa" onError={() => onBrokenCover(art)} />
              ) : (
                <Icon name="music.note" size={cover * 0.42} color={idle ? colors.mutedForeground : colors.primary} />
              )}
            </View>
            <View className="w-full items-center" style={{ gap: px(5) }}>
              <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: type(25, 13), textAlign: "center" }}>{track ? trackTitle(track.name) : "Nenhuma música tocando"}</Text>
              <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: type(18, 10), textAlign: "center" }}>{track ? track.folderName : music.tracks.length ? "Sua biblioteca está pronta" : "Selecione uma pasta ou USB"}</Text>
            </View>
          </Pressable>
          <Progress frozen={staticPreview} />
          <View className="flex-row items-center justify-between">
            <Pressable className="items-center justify-center" style={{ width: tap(54), height: tap(54) }} accessibilityRole="button" accessibilityLabel="Aleatório" onPress={command(music.shuffle)}>
              <Icon name="shuffle" size={type(27, 16)} color={player.shuffle ? colors.primary : colors.mutedForeground} />
            </Pressable>
            <Pressable className="items-center justify-center" style={{ width: tap(54), height: tap(54) }} accessibilityRole="button" accessibilityLabel="Anterior" disabled={idle} onPress={command(music.back)}>
              <Icon name="backward.end.fill" size={type(29, 17)} color={idle ? colors.mutedForeground : colors.foreground} />
            </Pressable>
            <Pressable className="items-center justify-center bg-primary" style={{ width: tap(68), height: tap(68), borderRadius: tap(34) }} accessibilityRole="button" accessibilityLabel={player.playing ? "Pausar" : "Tocar"} onPress={onPlay}>
              <Icon name={player.playing ? "pause.fill" : "play.fill"} size={type(34, 19)} color={colors.primaryForeground} />
            </Pressable>
            <Pressable className="items-center justify-center" style={{ width: tap(54), height: tap(54) }} accessibilityRole="button" accessibilityLabel="Próxima" disabled={idle} onPress={command(music.skip)}>
              <Icon name="forward.end.fill" size={type(29, 17)} color={idle ? colors.mutedForeground : colors.foreground} />
            </Pressable>
            <Pressable className="items-center justify-center" style={{ width: tap(54), height: tap(54) }} accessibilityRole="button" accessibilityLabel={repeatLabel} onPress={command(music.repeat)}>
              <Icon name={player.repeat === "one" ? "repeat.1" : "repeat"} size={type(27, 16)} color={player.repeat === "off" ? colors.mutedForeground : colors.primary} />
            </Pressable>
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between" style={{ height: footerH, gap: px(18) }}>
        <View className="flex-row items-center" style={{ gap: px(14) }}>
          <View style={{ width: px(4), height: px(30), borderRadius: px(2), backgroundColor: light ? "#b3262d" : "#e0444b" }} />
          <Text className="text-muted-foreground" style={{ fontSize: type(17, 10), letterSpacing: 1 }}>NEXOR DRIVE</Text>
        </View>
        <View className="flex-row items-center" style={{ gap: px(14) }}>
          <Pressable className="items-center justify-center bg-secondary" style={{ width: tap(58), height: tap(58), borderRadius: px(14) }} accessibilityRole="button" accessibilityLabel="Diminuir volume" disabled={volume === 0} onPress={command(() => music.changeVolume(-1))}>
            <Icon name="minus" size={type(26, 15)} color={colors.foreground} />
          </Pressable>
          <View className="items-center" style={{ minWidth: px(112) }} accessibilityLabel={`Volume ${volume} de ${VOLUME_MAX}`}>
            <Text className="font-semibold text-foreground" style={{ fontSize: type(25, 13), fontVariant: ["tabular-nums"] }}>{volume}%</Text>
            <Text className="text-muted-foreground" style={{ fontSize: type(14, 9) }}>VOLUME</Text>
          </View>
          <Pressable className="items-center justify-center bg-secondary" style={{ width: tap(58), height: tap(58), borderRadius: px(14) }} accessibilityRole="button" accessibilityLabel={volume === 0 ? "Ativar som" : "Silenciar"} onPress={command(music.toggleMute)}>
            <Icon name={volume === 0 ? "speaker.wave.2" : "speaker.slash"} size={type(24, 14)} color={volume === 0 ? colors.primary : colors.foreground} />
          </Pressable>
          <Pressable className="items-center justify-center bg-secondary" style={{ width: tap(58), height: tap(58), borderRadius: px(14) }} accessibilityRole="button" accessibilityLabel="Aumentar volume" disabled={volume === VOLUME_MAX} onPress={command(() => music.changeVolume(1))}>
            <Icon name="plus" size={type(26, 15)} color={colors.foreground} />
          </Pressable>
        </View>
      </View>
    </View>
  );
});
