import { Image } from "expo-image";
import { useState } from "react";
import { Text, View } from "react-native";

import { trackTitle } from "@/lib/media-files";
import { useThemeColors } from "@/lib/theme";
import { type Music, useProgress } from "@/lib/use-music";

import { useScale } from "./scale";
import { SeekTrack } from "./SeekTrack";
import { EqualizerPanel } from "./EqualizerPanel";
import { MusicPanel } from "./MusicPanel";
import { Icon, Panel, RoundButton } from "./ui";

function SeekBar({ onSeek }: { onSeek: (fraction: number) => void }) {
  const { position, duration } = useProgress();
  return <SeekTrack position={position} duration={duration} label="Posição na música" onSeek={onSeek} />;
}

/** Split-screen music experience: polished player on the left, browsable library on the right. */
export function NowPlayingPanel({ music, onBack }: { music: Music; onBack: () => void }) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state } = music;
  const [brokenCover, setBrokenCover] = useState<string | null>(null);
  const [equalizerOpen, setEqualizerOpen] = useState(false);
  const art = music.cover && music.cover !== brokenCover ? music.cover : null;
  const repeatLabel = state.repeat === "off" ? "Repetição desligada" : state.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const titleSize = s.type(34, 17);

  if (equalizerOpen) return <EqualizerPanel onBack={() => setEqualizerOpen(false)} />;

  return (
    <Panel title="Música" onBack={onBack}>
      <View className="flex-1 flex-row" style={{ gap: s.px(14), minHeight: 0 }}>
        <View className="flex-1 bg-card border-hairline border-border overflow-hidden" style={{ flex: 1, minWidth: 0, borderRadius: s.px(26) }}>
          <View className="flex-row items-center justify-between" style={{ paddingHorizontal: s.px(20), paddingTop: s.px(16), paddingBottom: s.px(10) }}>
            <View style={{ gap: 2 }}>
              <Text className="font-bold text-foreground" style={{ fontSize: s.type(24, 13), letterSpacing: 1 }}>REPRODUTOR</Text>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(16, 10) }}>Sua música, do seu jeito</Text>
            </View>
            <RoundButton size={54} icon="slider.horizontal.3" android="equalizer" label="Abrir equalizador" onPress={() => setEqualizerOpen(true)} />
          </View>

          {track ? (
            <View className="flex-1 justify-between" style={{ paddingHorizontal: s.px(20), paddingBottom: s.px(16), minHeight: 0 }}>
              <View className="flex-1 items-center justify-center" style={{ minHeight: 0, gap: s.px(12) }}>
                <View className="items-center justify-center bg-secondary border-hairline border-border overflow-hidden" style={{ width: "48%", aspectRatio: 1, maxHeight: "58%", borderRadius: s.px(22), elevation: 5 }}>
                  {art ? <Image source={{ uri: art }} contentFit="cover" style={{ width: "100%", height: "100%" }} onError={() => setBrokenCover(art)} /> : (
                    <View className="flex-1 items-center justify-center" style={{ width: "100%", height: "100%", backgroundColor: colors.secondary }}>
                      <Icon name="music.note" size={s.px(72)} color={colors.primary} />
                    </View>
                  )}
                </View>
                <View className="items-center" style={{ width: "100%", gap: s.px(4) }}>
                  <Text className="font-bold text-foreground text-center" numberOfLines={2} style={{ fontSize: titleSize, lineHeight: titleSize * 1.15 }}>{trackTitle(track.name)}</Text>
                  <Text className="text-muted-foreground text-center" numberOfLines={1} style={{ fontSize: s.type(20, 12) }}>{track.folderName}</Text>
                  <View className="flex-row items-center bg-secondary" style={{ borderRadius: 20, paddingHorizontal: s.px(12), paddingVertical: s.px(5), marginTop: s.px(3), gap: s.px(6) }}>
                    <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: state.playing ? colors.primary : colors.muted }} />
                    <Text className="text-muted-foreground" style={{ fontSize: s.type(15, 10) }}>{state.playing ? "TOCANDO AGORA" : "EM PAUSA"} · {state.cursor + 1}/{music.queue.length}</Text>
                  </View>
                </View>
              </View>
              <View style={{ gap: s.px(8) }}>
                <SeekBar onSeek={music.seek} />
                <View className="flex-row items-center justify-center" style={{ gap: s.px(10) }}>
                  <RoundButton size={52} icon="shuffle" label="Aleatório" selected={state.shuffle} onPress={music.shuffle} />
                  <RoundButton size={58} icon="backward.end.fill" label="Anterior" onPress={music.back} />
                  <RoundButton size={76} selected icon={state.playing ? "pause.fill" : "play.fill"} label={state.playing ? "Pausar" : "Tocar"} onPress={() => music.toggle()} />
                  <RoundButton size={58} icon="forward.end.fill" label="Próxima" onPress={music.skip} />
                  <RoundButton size={52} icon={state.repeat === "one" ? "repeat.1" : "repeat"} android={state.repeat === "one" ? "repeat_one" : undefined} label={repeatLabel} selected={state.repeat !== "off"} onPress={music.repeat} />
                </View>
              </View>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center" style={{ padding: s.px(24), gap: s.px(12) }}>
              <View className="items-center justify-center bg-secondary border-hairline border-border" style={{ width: s.px(132), height: s.px(132), borderRadius: s.px(28) }}>
                <Icon name="music.note" size={s.px(62)} color={colors.primary} />
              </View>
              <Text className="font-bold text-foreground text-center" style={{ fontSize: s.type(28, 16) }}>Pronto para tocar</Text>
              <Text className="text-muted-foreground text-center" style={{ fontSize: s.type(18, 11) }}>Escolha uma música na biblioteca ao lado para começar.</Text>
            </View>
          )}
        </View>

        <View style={{ flex: 1, minWidth: 0 }}>
          <MusicPanel music={music} initialTab="pastas" onBack={() => {}} onSettings={() => {}} onPlayer={() => {}} embedded />
        </View>
      </View>
    </Panel>
  );
}
