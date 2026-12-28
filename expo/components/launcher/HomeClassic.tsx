import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, View } from "react-native";
import { Text } from "./LauncherText";

import { NativeClock } from "./NativeClock";
import { tick } from "@/lib/haptics";
import { trackTitle } from "@/lib/media-files";
import { VOLUME_MAX } from "@/lib/player-queue";
import { useThemeColors } from "@/lib/theme";

import { BrandMark } from "./BrandMark";
import type { HomeProps } from "./home";
import { Progress } from "./Progress";
import { ShortcutGrid } from "./Shortcuts";
import { useScale } from "./scale";
import { HomeCustomizeButton, Icon, ModeButton } from "./ui";

/**
 * The first home screen: the clock and the player on the left, the nine shortcuts three by three on the right,
 * the maker's mark and the volume along the foot. Drawn again only when what it shows changes.
 */
export const HomeClassic = memo(function HomeClassic({ hidden, width, time, date, brand, vehicle, music, art, onBrokenCover, slots, apps, cardStyle, light, onToggleMode, onCustomize, offerDefault, onSetDefault, onPlay, onPlayer, onOpenSlot, onHoldSlot }: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { px, type, tap, side } = s;
  const gap = px(64);
  const strip = tap(80) + px(16);
  const mainH = px(720) - px(36) - strip - px(36);
  const gridW = ((width - side * 2 - gap) * 14) / 25;
  const cellGap = px(20);
  const cellW = (gridW - cellGap * 2) / 3;
  const cellH = (mainH - cellGap * 2) / 3;
  const labelSize = type(24, 12);
  const box = Math.max(px(44), Math.min(cellW, cellH - labelSize * 1.3 - px(12)));
  const cover = px(120);
  const cardInset = px(24);

  const { track, state: player, volume } = music;
  const idle = !track;
  const repeatLabel = player.repeat === "off" ? "Repetição desligada" : player.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const command = (run: () => void) => () => {
    tick();
    run();
  };

  return (
    <>
        {/* Hidden, not removed, under an open panel: nothing behind it can be reached. */}
        <View className="flex-1 flex-row" style={{ gap, marginBottom: px(20), display: hidden ? "none" : "flex" }}>
          {/* Clock, date and the player */}
          <View style={{ flex: 11 }}>
            <NativeClock
              time={time}
              date={date}
              clockSize={px(128)}
              dateSize={type(30, 13)}
              clockColor={colors.foreground}
              dateColor={colors.mutedForeground}
              height={px(190)}
            />

            <View
              className="flex-1 justify-between border-hairline border-border bg-card"
              style={[{ marginTop: px(24), borderRadius: px(32), padding: cardInset }, cardStyle]}
            >
              {/* The song and its bar open the large player; with nothing playing, the music to choose from. */}
              <Pressable
                className="flex-1 active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel={track ? `Abrir o reprodutor: ${trackTitle(track.name)}` : "Abrir as músicas"}
                onPress={command(onPlayer)}
              >
              <View className="flex-row items-center" style={{ gap: px(24) }}>
                <View
                  className="items-center justify-center overflow-hidden border-hairline border-border bg-secondary"
                  style={{ width: cover, height: cover, borderRadius: Math.max(4, px(32) - cardInset) }}
                >
                  {art ? (
                    <Image
                      source={{ uri: art }}
                      contentFit="cover"
                      style={{ width: cover, height: cover }}
                      accessibilityLabel="Capa"
                      onError={() => onBrokenCover(art)}
                    />
                  ) : (
                    <Icon name="music.note" size={cover * 0.45} color={idle ? colors.mutedForeground : colors.primary} />
                  )}
                </View>
                <View className="flex-1" style={{ gap: px(6) }}>
                  <Text className="font-semibold text-foreground" numberOfLines={1} style={{ color: colors.customButtons ? colors.primary : colors.foreground, fontSize: type(32, 15), lineHeight: type(32, 15) * 1.25 }}>
                    {track ? trackTitle(track.name) : "Nenhuma música tocando"}
                  </Text>
                  <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: type(24, 13), lineHeight: type(24, 13) * 1.3 }}>
                    {track
                      ? track.folderName
                      : music.tracks.length > 0
                        ? "Toque em tocar para ouvir suas músicas"
                        : "Abra Música para escolher a pasta ou o pendrive"}
                  </Text>
                </View>
              </View>

              <View className="flex-1" />
              <Progress />
              <View className="flex-1" />
              </Pressable>

              <View className="flex-row items-center justify-between">
                <Pressable
                  className="items-center justify-center active:opacity-60"
                  style={{ width: tap(80), height: tap(80) }}
                  accessibilityRole="button"
                  accessibilityLabel="Aleatório"
                  accessibilityState={{ selected: player.shuffle }}
                  onPress={command(music.shuffle)}
                >
                  <Icon name="shuffle" size={type(40, 22)} color={player.shuffle ? colors.primary : colors.mutedForeground} />
                </Pressable>
                <Pressable
                  className="items-center justify-center active:opacity-60"
                  style={{ width: tap(80), height: tap(80) }}
                  accessibilityRole="button"
                  accessibilityLabel="Anterior"
                  accessibilityState={{ disabled: idle }}
                  disabled={idle}
                  onPress={command(music.back)}
                >
                  <Icon name="backward.end.fill" size={type(44, 24)} color={idle ? colors.mutedForeground : colors.foreground} />
                </Pressable>
                <Pressable
                  className="items-center justify-center bg-primary active:opacity-80"
                  style={{ width: tap(96), height: tap(96), borderRadius: tap(96) / 2 }}
                  accessibilityRole="button"
                  accessibilityLabel={player.playing ? "Pausar" : "Tocar"}
                  onPress={onPlay}
                >
                  <Icon name={player.playing ? "pause.fill" : "play.fill"} size={type(48, 26)} color={colors.primaryForeground} />
                </Pressable>
                <Pressable
                  className="items-center justify-center active:opacity-60"
                  style={{ width: tap(80), height: tap(80) }}
                  accessibilityRole="button"
                  accessibilityLabel="Próxima"
                  accessibilityState={{ disabled: idle }}
                  disabled={idle}
                  onPress={command(music.skip)}
                >
                  <Icon name="forward.end.fill" size={type(44, 24)} color={idle ? colors.mutedForeground : colors.foreground} />
                </Pressable>
                <Pressable
                  className="items-center justify-center active:opacity-60"
                  style={{ width: tap(80), height: tap(80) }}
                  accessibilityRole="button"
                  accessibilityLabel={repeatLabel}
                  onPress={command(music.repeat)}
                >
                  <Icon
                    name={player.repeat === "one" ? "repeat.1" : "repeat"}
                    android={player.repeat === "one" ? "repeat_one" : undefined}
                    size={type(40, 22)}
                    color={player.repeat === "off" ? colors.mutedForeground : colors.primary}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          <ShortcutGrid slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} box={box} gap={cellGap} labelSize={labelSize} />
        </View>

        {/* Volume */}
        <View className="flex-row items-center justify-between" style={{ height: strip, display: hidden ? "none" : "flex" }}>
          <View className="flex-1 flex-row items-center" style={{ gap: px(36) }}>
            <BrandMark brand={brand} vehicle={vehicle} />
            {offerDefault ? (
              <Pressable
                className="justify-center active:opacity-60"
                style={{ minHeight: s.tap(44), minWidth: s.tap(44) }}
                accessibilityRole="button"
                onPress={onSetDefault}
              >
                <Text className="font-medium text-primary" numberOfLines={1} style={{ fontSize: type(22, 12) }}>
                  Definir como tela inicial
                </Text>
              </Pressable>
            ) : undefined}
          </View>
          <View className="flex-row items-center" style={{ gap: px(24) }}>
            <HomeCustomizeButton onPress={onCustomize} size={66} />
            <View style={{ marginRight: px(24) }}>
              <ModeButton light={light} onPress={command(onToggleMode)} />
            </View>
            <Pressable
              className="items-center justify-center bg-secondary active:opacity-60"
              style={{ width: tap(80), height: tap(80), borderRadius: tap(80) / 2, opacity: volume === 0 ? 0.4 : 1 }}
              accessibilityRole="button"
              accessibilityLabel="Diminuir volume"
              disabled={volume === 0}
              onPress={command(() => music.changeVolume(-1))}
            >
              <Icon name="minus" size={type(36, 20)} color={colors.foreground} />
            </Pressable>
            <View className="flex-row items-baseline justify-center" style={{ minWidth: px(190), gap: px(10) }} accessibilityLabel={`Volume ${volume} de ${VOLUME_MAX}`}>
              <Text className="text-muted-foreground" style={{ fontSize: type(24, 12) }}>
                Volume
              </Text>
              <Text className="font-semibold text-foreground" style={{ fontSize: type(34, 16), fontVariant: ["tabular-nums"] }}>
                {volume}
              </Text>
            </View>
            <Pressable
              className="items-center justify-center bg-secondary active:opacity-60"
              style={{ width: tap(80), height: tap(80), borderRadius: tap(80) / 2 }}
              accessibilityRole="button"
              accessibilityLabel={volume === 0 ? "Ativar som" : "Silenciar"}
              onPress={command(music.toggleMute)}
            >
              <Icon name={volume === 0 ? "speaker.wave.2" : "speaker.slash"} android={volume === 0 ? "volume_up" : "volume_off"} size={type(34, 19)} color={volume === 0 ? colors.primary : colors.foreground} />
            </Pressable>
            <Pressable
              className="items-center justify-center bg-secondary active:opacity-60"
              style={{ width: tap(80), height: tap(80), borderRadius: tap(80) / 2, opacity: volume === VOLUME_MAX ? 0.4 : 1 }}
              accessibilityRole="button"
              accessibilityLabel="Aumentar volume"
              disabled={volume === VOLUME_MAX}
              onPress={command(() => music.changeVolume(1))}
            >
              <Icon name="plus" size={type(36, 20)} color={colors.foreground} />
            </Pressable>
          </View>
        </View>
    </>
  );
});
