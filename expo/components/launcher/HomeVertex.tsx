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

/** Vértice: a clean cockpit composition with a wide shortcut field and a dedicated music panel. */
export const HomeVertex = memo(function HomeVertex({ hidden, width, time, date, brand, vehicle, music, art, onBrokenCover, slots, apps, cardStyle, light, onToggleMode, onCustomize, offerDefault, onSetDefault, onPlay, onPlayer, onOpenSlot, onHoldSlot }: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state: player, volume } = music;
  const idle = !track;
  const gap = s.px(20);
  const inset = s.px(18);
  const key = s.tap(54);
  const availableW = width - s.side * 2;
  const playerW = Math.max(s.px(260), Math.min(s.px(360), availableW * 0.33));
  const gridW = availableW - playerW - gap;
  const labelSize = s.type(17, 10);
  const cellGap = s.px(12);
  const cellW = (gridW - cellGap * 2) / 3;
  const box = Math.max(s.px(52), Math.min(s.px(116), cellW * 0.76));
  const title = track ? trackTitle(track.name) : "Nenhuma música tocando";
  const control = (name: SFSymbol, label: string, action: () => void, disabled = false) => (
    <Pressable className="items-center justify-center active:opacity-60" style={{ width: key, height: key, opacity: disabled ? 0.35 : 1 }} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} onPress={() => { tick(); action(); }}>
      <Icon name={name} size={s.type(34, 20)} color={colors.foreground} />
    </Pressable>
  );

  return (
    <View className="flex-1" style={{ gap, display: hidden ? "none" : "flex" }}>
      <View className="flex-row items-center justify-between" style={{ minHeight: s.px(58) }}>
        <NativeClock
          time={time}
          date={date}
          clockSize={s.type(48, 25)}
          dateSize={s.type(22, 12)}
          clockColor={colors.foreground}
          dateColor={colors.mutedForeground}
          orientation="horizontal"
          horizontalGap={s.px(22)}
          height={s.px(58)}
          width={s.px(360)}
        />
        <View className="flex-row items-center" style={{ gap: s.px(26) }}>
          {offerDefault ? <Pressable className="justify-center active:opacity-60" style={{ minHeight: 44 }} accessibilityRole="button" onPress={onSetDefault}><Text className="font-medium text-primary" style={{ fontSize: s.type(19, 11) }}>Definir como tela inicial</Text></Pressable> : undefined}
          <BrandMark brand={brand} vehicle={vehicle} />
          <HomeCustomizeButton onPress={onCustomize} size={52} />
          <ModeButton light={light} size={54} onPress={() => { tick(); onToggleMode(); }} />
        </View>
      </View>

      <View className="flex-1 flex-row" style={{ gap }}>
        <View className="flex-1 justify-center">
          <ShortcutGrid slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} box={box} gap={cellGap} labelSize={labelSize} rectangular />
        </View>

        <View className="border-hairline border-border bg-card" style={[{ width: playerW, borderRadius: s.px(24), padding: inset, justifyContent: "space-between", minWidth: 0, overflow: "hidden" }, cardStyle]}>
          <View className="flex-row items-center justify-between">
            <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 1.1 }}>TOCANDO AGORA</Text>
            <Icon name="waveform" size={s.type(24, 14)} color={colors.primary} />
          </View>
          <Pressable className="flex-1 items-center justify-center active:opacity-70" accessibilityRole="button" accessibilityLabel="Abrir reprodutor" onPress={() => { tick(); onPlayer(); }}>
            <View className="items-center justify-center overflow-hidden border-hairline border-border bg-secondary" style={{ width: Math.min(playerW * 0.60, s.px(148)), aspectRatio: 1, borderRadius: s.px(18) }}>
              {art ? <Image source={{ uri: art }} contentFit="cover" style={{ width: "100%", height: "100%" }} accessibilityLabel="Capa da música" onError={() => onBrokenCover(art)} /> : <Icon name="music.note" size={s.type(62, 32)} color={colors.primary} />}
            </View>
            <Text className="font-semibold text-foreground" numberOfLines={1} style={{ color: colors.customButtons ? colors.primary : colors.foreground, width: "100%", flexShrink: 1, fontSize: s.type(19, 11), lineHeight: s.type(22, 13), textAlign: "center", marginTop: s.px(10), paddingHorizontal: s.px(4) }}>{title}</Text>
            <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(14, 9), marginTop: s.px(4), width: "100%", textAlign: "center" }}>{track ? track.folderName : music.tracks.length ? "Escolha uma música" : "Abra Música para começar"}</Text>
          </Pressable>
          <Progress />
          <View className="flex-row items-center justify-between">
            {control("backward.end.fill", "Faixa anterior", music.back, idle)}
            <Pressable className="items-center justify-center bg-primary active:opacity-80" style={{ width: s.tap(64), height: s.tap(64), borderRadius: s.tap(64) / 2 }} accessibilityRole="button" accessibilityLabel={player.playing ? "Pausar" : "Tocar"} onPress={onPlay}>
              <Icon name={player.playing ? "pause.fill" : "play.fill"} size={s.type(34, 20)} color={colors.primaryForeground} />
            </Pressable>
            {control("forward.end.fill", "Próxima faixa", music.skip, idle)}
          </View>
        </View>
      </View>

      <View className="flex-row items-center justify-between" style={{ minHeight: key }}>
        <View className="flex-row items-center" style={{ gap: s.px(8) }}>
          {control("minus", "Diminuir volume", () => music.changeVolume(-1), volume === 0)}
          <Text className="font-semibold text-foreground" style={{ fontSize: s.type(18, 11), fontVariant: ["tabular-nums"], minWidth: s.px(42), textAlign: "center" }}>{volume}</Text>
          {control(volume === 0 ? "speaker.wave.2" : "speaker.slash", volume === 0 ? "Ativar som" : "Silenciar", music.toggleMute)}
          {control("plus", "Aumentar volume", () => music.changeVolume(1), volume === VOLUME_MAX)}
        </View>
        <Text className="text-muted-foreground" style={{ fontSize: s.type(16, 10), letterSpacing: 1.2 }}>NEXOR</Text>
      </View>
    </View>
  );
});
