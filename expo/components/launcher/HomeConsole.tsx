import { Image } from "expo-image";
import type { SFSymbol } from "expo-symbols";
import { memo, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { tick } from "@/lib/haptics";
import { trackTitle } from "@/lib/media-files";
import { VOLUME_MAX } from "@/lib/player-queue";
import { useThemeColors } from "@/lib/theme";

import { BrandMark } from "./BrandMark";
import type { HomeProps } from "./home";
import { Progress } from "./Progress";
import { ShortcutBar } from "./Shortcuts";
import { useScale } from "./scale";
import { Icon, ModeButton } from "./ui";

/**
 * The second home screen: the clock and the maker's mark on one line at the top, the player with a large cover in
 * the middle beside the volume, and the nine shortcuts in one bar along the foot. The same parts as the classic
 * home screen, doing the same work.
 */
export const HomeConsole = memo(function HomeConsole({ hidden, staticPreview = false, time, date, brand, vehicle, music, art, onBrokenCover, slots, apps, cardStyle, light, onToggleMode, offerDefault, onSetDefault, onPlay, onPlayer, onOpenSlot, onHoldSlot }: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state: player, volume } = music;
  const idle = !track;
  const repeatLabel = player.repeat === "off" ? "Repetição desligada" : player.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";

  const inset = s.px(24);
  const radius = s.px(32);
  // The cover is as tall as the card allows, so it is measured.
  const [cardH, setCardH] = useState(0);
  const cover = Math.max(s.px(44), (cardH || s.px(390)) - inset * 2);
  const key = s.tap(88);

  const command = (run: () => void) => () => {
    tick();
    run();
  };
  const openPlayer = () => {
    tick();
    onPlayer();
  };
  const playerLabel = track ? `Abrir o reprodutor: ${trackTitle(track.name)}` : "Abrir as músicas";

  const control = (name: SFSymbol, text: string, onPress: () => void, color: string, options?: { android?: string; disabled?: boolean; selected?: boolean }) => (
    <Pressable
      className="items-center justify-center active:opacity-60"
      style={{ width: s.tap(80), height: s.tap(80) }}
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: !!options?.disabled, selected: !!options?.selected }}
      disabled={options?.disabled}
      onPress={command(onPress)}
    >
      <Icon name={name} android={options?.android} size={s.type(42, 23)} color={color} />
    </Pressable>
  );

  return (
    <View className="flex-1" style={{ gap: s.px(20), display: hidden ? "none" : "flex" }}>
      {/* Clock and date on one baseline, the maker's mark across from them */}
      <View className="flex-row items-center justify-between" style={{ gap: s.px(32) }}>
        <View className="flex-1 flex-row items-baseline" style={{ gap: s.px(28) }}>
          <Text
            className="text-foreground"
            accessibilityRole="header"
            style={{ fontSize: s.px(88), lineHeight: s.px(104), fontWeight: "200", letterSpacing: -s.px(2), fontVariant: ["tabular-nums"] }}
          >
            {time}
          </Text>
          <Text className="flex-1 text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(28, 13), lineHeight: s.type(28, 13) * 1.3 }}>
            {date}
          </Text>
        </View>
        {offerDefault ? (
          <Pressable className="justify-center active:opacity-60" style={{ minHeight: s.tap(44), minWidth: s.tap(44) }} accessibilityRole="button" onPress={onSetDefault}>
            <Text className="font-medium text-primary" numberOfLines={1} style={{ fontSize: s.type(22, 12) }}>
              Definir como tela inicial
            </Text>
          </Pressable>
        ) : undefined}
        <ModeButton light={light} onPress={command(onToggleMode)} size={72} />
        <BrandMark brand={brand} vehicle={vehicle} />
      </View>

      {/* The player, with the volume beside it */}
      <View className="flex-1 flex-row" style={{ gap: s.px(20) }}>
        <View
          className="flex-1 flex-row border-hairline border-border bg-card"
          style={[{ borderRadius: radius, padding: inset, gap: s.px(32) }, cardStyle]}
          onLayout={(event) => setCardH(Math.round(event.nativeEvent.layout.height))}
        >
          <Pressable
            className="items-center justify-center overflow-hidden bg-secondary active:opacity-60"
            style={{ width: cover, height: cover, borderRadius: Math.max(4, radius - inset) }}
            accessibilityRole="button"
            accessibilityLabel={playerLabel}
            onPress={openPlayer}
          >
            {art ? (
              <Image source={{ uri: art }} contentFit="cover" style={{ width: cover, height: cover }} accessibilityLabel="Capa" onError={() => onBrokenCover(art)} />
            ) : (
              <Icon name="music.note" size={cover * 0.36} color={idle ? colors.mutedForeground : colors.primary} />
            )}
          </Pressable>

          <View className="flex-1 justify-between">
            <Pressable className="flex-1 active:opacity-60" accessibilityRole="button" accessibilityLabel={playerLabel} onPress={openPlayer}>
              <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(40, 16), lineHeight: s.type(40, 16) * 1.25 }}>
                {track ? trackTitle(track.name) : "Nenhuma música tocando"}
              </Text>
              <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(26, 13), lineHeight: s.type(26, 13) * 1.3, marginTop: s.px(4) }}>
                {track ? track.folderName : music.tracks.length > 0 ? "Toque em tocar para ouvir suas músicas" : "Abra Música para escolher a pasta ou o pendrive"}
              </Text>
              <View className="flex-1" />
              <Progress frozen={staticPreview} />
              <View className="flex-1" />
            </Pressable>

            <View className="flex-row items-center justify-between">
              {control("shuffle", "Aleatório", music.shuffle, player.shuffle ? colors.primary : colors.mutedForeground, { selected: player.shuffle })}
              {control("backward.end.fill", "Anterior", music.back, idle ? colors.mutedForeground : colors.foreground, { disabled: idle })}
              <Pressable
                className="items-center justify-center bg-primary active:opacity-80"
                style={{ width: s.tap(104), height: s.tap(104), borderRadius: s.tap(104) / 2 }}
                accessibilityRole="button"
                accessibilityLabel={player.playing ? "Pausar" : "Tocar"}
                onPress={onPlay}
              >
                <Icon name={player.playing ? "pause.fill" : "play.fill"} size={s.type(50, 26)} color={colors.primaryForeground} />
              </Pressable>
              {control("forward.end.fill", "Próxima", music.skip, idle ? colors.mutedForeground : colors.foreground, { disabled: idle })}
              {control(player.repeat === "one" ? "repeat.1" : "repeat", repeatLabel, music.repeat, player.repeat === "off" ? colors.mutedForeground : colors.primary, {
                android: player.repeat === "one" ? "repeat_one" : undefined,
              })}
            </View>
          </View>
        </View>

        {/* Volume: one upright key, louder at the top */}
        <View className="items-center justify-between border-hairline border-border bg-card" style={[{ width: key + s.px(24), borderRadius: (key + s.px(24)) / 2 }, cardStyle]}>
          <Pressable
            className="items-center justify-center active:opacity-60"
            style={{ width: key, height: key, opacity: volume === VOLUME_MAX ? 0.4 : 1 }}
            accessibilityRole="button"
            accessibilityLabel="Aumentar volume"
            disabled={volume === VOLUME_MAX}
            onPress={command(() => music.changeVolume(1))}
          >
            <Icon name="plus" size={s.type(38, 20)} color={colors.foreground} />
          </Pressable>
          <View className="items-center" accessibilityLabel={`Volume ${volume} de ${VOLUME_MAX}`}>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(40, 17), lineHeight: s.type(40, 17) * 1.2, fontVariant: ["tabular-nums"] }}>
              {volume}
            </Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(18, 11), lineHeight: s.type(18, 11) * 1.3 }}>
              Volume
            </Text>
          </View>
          <Pressable
            className="items-center justify-center active:opacity-60"
            style={{ width: key, height: key }}
            accessibilityRole="button"
            accessibilityLabel={volume === 0 ? "Ativar som" : "Silenciar"}
            onPress={command(music.toggleMute)}
          >
            <Icon name={volume === 0 ? "speaker.wave.2" : "speaker.slash"} android={volume === 0 ? "volume_up" : "volume_off"} size={s.type(34, 19)} color={volume === 0 ? colors.primary : colors.foreground} />
          </Pressable>
          <Pressable
            className="items-center justify-center active:opacity-60"
            style={{ width: key, height: key, opacity: volume === 0 ? 0.4 : 1 }}
            accessibilityRole="button"
            accessibilityLabel="Diminuir volume"
            disabled={volume === 0}
            onPress={command(() => music.changeVolume(-1))}
          >
            <Icon name="minus" size={s.type(38, 20)} color={colors.foreground} />
          </Pressable>
        </View>
      </View>

      {/* Shortcuts: one bar, in the order of the classic grid */}
      <ShortcutBar slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} cardStyle={cardStyle} />
    </View>
  );
});
