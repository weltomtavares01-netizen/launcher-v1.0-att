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
import { ShortcutBar } from "./Shortcuts";
import { useScale } from "./scale";
import { HomeCustomizeButton, Icon, ModeButton } from "./ui";

/**
 * The third home screen, and the lightest: the clock alone in the middle, the song and its controls on one line,
 * the nine shortcuts in a bar with no surface behind them. It shows no cover and no progress bar, so nothing on it
 * is drawn again while a song plays; both are one touch away, in the large player.
 */
export const HomeMinimal = memo(function HomeMinimal({ hidden, time, date, brand, vehicle, music, slots, apps, light, onToggleMode, onCustomize, offerDefault, onSetDefault, onPlay, onPlayer, onOpenSlot, onHoldSlot }: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state: player, volume } = music;
  const idle = !track;
  const key = s.tap(80);
  const title = track ? trackTitle(track.name) : music.tracks.length > 0 ? "Toque em tocar para ouvir suas músicas" : "Nenhuma música tocando";

  const control = (name: SFSymbol, text: string, onPress: () => void, disabled: boolean) => (
    <Pressable
      className="items-center justify-center active:opacity-60"
      style={{ width: key, height: key, opacity: disabled ? 0.4 : 1 }}
      accessibilityRole="button"
      accessibilityLabel={text}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        tick();
        onPress();
      }}
    >
      <Icon name={name} size={s.type(40, 22)} color={colors.foreground} />
    </Pressable>
  );

  return (
    <View className="flex-1" style={{ gap: s.px(16), display: hidden ? "none" : "flex" }}>
      <View className="flex-row items-center justify-between" style={{ minHeight: s.px(60), gap: s.px(32) }}>
        <BrandMark brand={brand} vehicle={vehicle} />
        <View className="flex-row items-center" style={{ gap: s.px(32) }}>
          {offerDefault ? (
            <Pressable className="justify-center active:opacity-60" style={{ minHeight: 44, minWidth: 44 }} accessibilityRole="button" onPress={onSetDefault}>
              <Text className="font-medium text-primary" numberOfLines={1} style={{ fontSize: s.type(22, 12) }}>
                Definir como tela inicial
              </Text>
            </Pressable>
          ) : undefined}
          <HomeCustomizeButton onPress={onCustomize} size={58} />
          <ModeButton
            light={light}
            size={72}
            onPress={() => {
              tick();
              onToggleMode();
            }}
          />
        </View>
      </View>

      {/* The clock has the screen to itself */}
      <View className="flex-1 items-center justify-center" style={{ transform: [{ translateY: -s.px(24) }] }}>
        <NativeClock
          time={time}
          date={date}
          clockSize={s.px(200)}
          dateSize={s.type(30, 13)}
          clockColor={colors.foreground}
          dateColor={colors.mutedForeground}
          alignment="center"
          height={s.px(290)}
        />
      </View>

      {/* The song, its three controls and the volume on one line */}
      <View className="flex-row items-center" style={{ gap: s.px(24), marginBottom: s.px(24) }}>
        <Pressable
          className="flex-1 justify-center active:opacity-60"
          style={{ minHeight: key }}
          accessibilityRole="button"
          accessibilityLabel={track ? `Abrir o reprodutor: ${title}` : "Abrir as músicas"}
          onPress={() => {
            tick();
            onPlayer();
          }}
        >
          <Text className={idle ? "text-muted-foreground" : "font-medium text-foreground"} numberOfLines={1} style={{ color: !idle && colors.customButtons ? colors.primary : idle ? colors.mutedForeground : colors.foreground, fontSize: s.type(30, 14), lineHeight: s.type(30, 14) * 1.3 }}>
            {title}
          </Text>
        </Pressable>

        <View className="flex-row items-center" style={{ gap: s.px(8) }}>
          {control("backward.end.fill", "Anterior", music.back, idle)}
          <Pressable
            className="items-center justify-center bg-primary active:opacity-80"
            style={{ width: s.tap(88), height: s.tap(88), borderRadius: s.tap(88) / 2 }}
            accessibilityRole="button"
            accessibilityLabel={player.playing ? "Pausar" : "Tocar"}
            onPress={onPlay}
          >
            <Icon name={player.playing ? "pause.fill" : "play.fill"} size={s.type(44, 24)} color={colors.primaryForeground} />
          </Pressable>
          {control("forward.end.fill", "Próxima", music.skip, idle)}
        </View>

        <View className="flex-1 flex-row items-center justify-end">
          {control("minus", "Diminuir volume", () => music.changeVolume(-1), volume === 0)}
          <View className="flex-row items-center justify-center" style={{ minWidth: s.px(120), gap: s.px(10) }} accessibilityLabel={`Volume ${volume} de ${VOLUME_MAX}`}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={volume === 0 ? "Ativar som" : "Silenciar"}
              onPress={() => { tick(); music.toggleMute(); }}
            >
              <Icon name={volume === 0 ? "speaker.wave.2" : "speaker.slash"} android={volume === 0 ? "volume_up" : "volume_off"} size={s.type(28, 16)} color={volume === 0 ? colors.primary : colors.mutedForeground} />
            </Pressable>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(34, 16), lineHeight: s.type(34, 16) * 1.25, fontVariant: ["tabular-nums"] }}>
              {volume}
            </Text>
          </View>
          {control("plus", "Aumentar volume", () => music.changeVolume(1), volume === VOLUME_MAX)}
        </View>
      </View>

      <ShortcutBar bare slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} cardStyle={undefined} />
    </View>
  );
});
