import { Image } from "expo-image";
import type { SFSymbol } from "expo-symbols";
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
 * The fourth home screen, arranged like a car's dashboard screen: a narrow dock down the left side with the clock,
 * the day and night button and the volume; the nine shortcuts as large blocks in the middle; the player in a card
 * on the right, under the date. The same parts as the other home screens, doing the same work.
 */
export const HomeDash = memo(function HomeDash({ hidden, width, time, date, brand, vehicle, music, art, onBrokenCover, slots, apps, cardStyle, light, onToggleMode, onCustomize, offerDefault, onSetDefault, onPlay, onPlayer, onOpenSlot, onHoldSlot }: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { px, type, tap, side } = s;
  const { track, state: player, volume } = music;
  const idle = !track;
  const repeatLabel = player.repeat === "off" ? "Repetição desligada" : player.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";

  const gap = px(24);
  const key = tap(80);
  const dockW = Math.max(key + px(28), px(144));
  // The blocks are as large as the three columns and the three rows both allow.
  const gridW = ((width - side * 2 - dockW - gap * 2) * 14) / 24;
  const cellGap = px(20);
  const labelSize = type(22, 12);
  const box = Math.max(px(44), Math.min((gridW - cellGap * 2) / 3, (px(668) - cellGap * 2) / 3 - labelSize * 1.3 - px(12)));
  const inset = px(24);
  const radius = px(32);
  const cover = px(120);

  const command = (run: () => void) => () => {
    tick();
    run();
  };
  const playerLabel = track ? `Abrir o reprodutor: ${trackTitle(track.name)}` : "Abrir as músicas";

  const control = (name: SFSymbol, text: string, onPress: () => void, color: string, options?: { android?: string; disabled?: boolean; selected?: boolean }) => (
    <Pressable
      className="items-center justify-center active:opacity-60"
      style={{ width: tap(64), height: tap(64) }}
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled: !!options?.disabled, selected: !!options?.selected }}
      disabled={options?.disabled}
      onPress={command(onPress)}
    >
      <Icon name={name} android={options?.android} size={type(36, 22)} color={color} />
    </Pressable>
  );

  return (
    <View className="flex-1 flex-row" style={{ gap, display: hidden ? "none" : "flex" }}>
      {/* The dock: the clock at the top, day and night, and the volume at the foot, louder at the top */}
      <View
        className="items-center justify-between border-hairline border-border bg-card"
        style={[{ width: dockW, borderRadius: radius, paddingVertical: px(20) }, cardStyle]}
      >
        <NativeClock
          time={time}
          date=""
          clockSize={type(40, 18)}
          dateSize={0}
          clockColor={colors.foreground}
          dateColor={colors.mutedForeground}
          clockWeight="semibold"
          alignment="center"
          height={type(50, 22)}
        />
        <ModeButton light={light} onPress={command(onToggleMode)} size={72} />
        <HomeCustomizeButton onPress={onCustomize} size={60} />
        <View className="items-center">
          <Pressable
            className="items-center justify-center active:opacity-60"
            style={{ width: key, height: key, opacity: volume === VOLUME_MAX ? 0.4 : 1 }}
            accessibilityRole="button"
            accessibilityLabel="Aumentar volume"
            disabled={volume === VOLUME_MAX}
            onPress={command(() => music.changeVolume(1))}
          >
            <Icon name="plus" size={type(38, 20)} color={colors.foreground} />
          </Pressable>
          <View className="items-center" accessibilityLabel={`Volume ${volume} de ${VOLUME_MAX}`}>
            <Text className="font-semibold text-foreground" style={{ fontSize: type(36, 16), lineHeight: type(36, 16) * 1.2, fontVariant: ["tabular-nums"] }}>
              {volume}
            </Text>
            <Text className="text-muted-foreground" style={{ fontSize: type(18, 11), lineHeight: type(18, 11) * 1.3 }}>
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
            <Icon name={volume === 0 ? "speaker.wave.2" : "speaker.slash"} android={volume === 0 ? "volume_up" : "volume_off"} size={type(34, 19)} color={volume === 0 ? colors.primary : colors.foreground} />
          </Pressable>
          <Pressable
            className="items-center justify-center active:opacity-60"
            style={{ width: key, height: key, opacity: volume === 0 ? 0.4 : 1 }}
            accessibilityRole="button"
            accessibilityLabel="Diminuir volume"
            disabled={volume === 0}
            onPress={command(() => music.changeVolume(-1))}
          >
            <Icon name="minus" size={type(38, 20)} color={colors.foreground} />
          </Pressable>
        </View>
      </View>

      {/* The shortcuts as blocks, three by three, in the order of the classic grid */}
      <ShortcutGrid slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} box={box} gap={cellGap} labelSize={labelSize} />

      {/* The date, the player and the maker's mark */}
      <View style={{ flex: 10, gap: px(16) }}>
        <View className="flex-row items-center justify-between" style={{ gap: px(16), minHeight: px(44) }}>
          <Text className="flex-1 text-muted-foreground" numberOfLines={1} style={{ fontSize: type(26, 13), lineHeight: type(26, 13) * 1.3 }}>
            {date}
          </Text>
          {offerDefault ? (
            <Pressable className="justify-center active:opacity-60" style={{ minHeight: tap(44), minWidth: tap(44) }} accessibilityRole="button" onPress={onSetDefault}>
              <Text className="font-medium text-primary" numberOfLines={1} style={{ fontSize: type(20, 12) }}>
                Definir como tela inicial
              </Text>
            </Pressable>
          ) : undefined}
        </View>

        <View className="flex-1 justify-between border-hairline border-border bg-card" style={[{ borderRadius: radius, padding: inset }, cardStyle]}>
          {/* The song and its bar open the large player; with nothing playing, the music to choose from. */}
          <Pressable className="flex-1 active:opacity-60" accessibilityRole="button" accessibilityLabel={playerLabel} onPress={command(onPlayer)}>
            <View className="flex-row items-center" style={{ gap: px(20) }}>
              <View
                className="items-center justify-center overflow-hidden border-hairline border-border bg-secondary"
                style={{ width: cover, height: cover, borderRadius: Math.max(4, radius - inset) }}
              >
                {art ? (
                  <Image source={{ uri: art }} contentFit="cover" style={{ width: cover, height: cover }} accessibilityLabel="Capa" onError={() => onBrokenCover(art)} />
                ) : (
                  <Icon name="music.note" size={cover * 0.45} color={idle ? colors.mutedForeground : colors.primary} />
                )}
              </View>
              <View className="flex-1" style={{ gap: px(6) }}>
                <Text className="font-semibold text-foreground" numberOfLines={2} style={{ color: colors.customButtons ? colors.primary : colors.foreground, fontSize: type(28, 14), lineHeight: type(28, 14) * 1.25 }}>
                  {track ? trackTitle(track.name) : "Nenhuma música tocando"}
                </Text>
                <Text className="text-muted-foreground" numberOfLines={2} style={{ fontSize: type(22, 12), lineHeight: type(22, 12) * 1.3 }}>
                  {track ? track.folderName : music.tracks.length > 0 ? "Toque em tocar para ouvir suas músicas" : "Abra Música para escolher a pasta ou o pendrive"}
                </Text>
              </View>
            </View>
            <View className="flex-1" />
            <Progress />
            <View className="flex-1" />
          </Pressable>

          <View className="flex-row items-center justify-between">
            {control("shuffle", "Aleatório", music.shuffle, player.shuffle ? colors.primary : colors.mutedForeground, { selected: player.shuffle })}
            {control("backward.end.fill", "Anterior", music.back, idle ? colors.mutedForeground : colors.foreground, { disabled: idle })}
            <Pressable
              className="items-center justify-center bg-primary active:opacity-80"
              style={{ width: tap(88), height: tap(88), borderRadius: tap(88) / 2 }}
              accessibilityRole="button"
              accessibilityLabel={player.playing ? "Pausar" : "Tocar"}
              onPress={onPlay}
            >
              <Icon name={player.playing ? "pause.fill" : "play.fill"} size={type(44, 24)} color={colors.primaryForeground} />
            </Pressable>
            {control("forward.end.fill", "Próxima", music.skip, idle ? colors.mutedForeground : colors.foreground, { disabled: idle })}
            {control(player.repeat === "one" ? "repeat.1" : "repeat", repeatLabel, music.repeat, player.repeat === "off" ? colors.mutedForeground : colors.primary, {
              android: player.repeat === "one" ? "repeat_one" : undefined,
            })}
          </View>
        </View>

        <View className="flex-row items-center justify-end" style={{ minHeight: px(60) }}>
          <BrandMark brand={brand} vehicle={vehicle} />
        </View>
      </View>
    </View>
  );
});
