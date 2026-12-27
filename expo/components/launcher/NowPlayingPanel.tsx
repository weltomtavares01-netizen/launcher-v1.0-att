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

export function NowPlayingPanel({ music, onBack }: { music: Music; onBack: () => void }) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state } = music;
  const [brokenCover, setBrokenCover] = useState<string | null>(null);
  const [equalizerOpen, setEqualizerOpen] = useState(false);
  const art = music.cover && music.cover !== brokenCover ? music.cover : null;
  const repeatLabel = state.repeat === "off" ? "Repetição desligada" : state.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const titleSize = s.type(31, 16);

  if (equalizerOpen) return <EqualizerPanel onBack={() => setEqualizerOpen(false)} />;

  return (
    <Panel title="Música" onBack={onBack}>
      <View className="flex-1 flex-row" style={{ gap: s.px(10), minHeight: 0 }}>
        <View className="flex-1 bg-card border-hairline border-border overflow-hidden" style={{ flex: 1.08, minWidth: 0, borderRadius: s.px(26) }}>
          <View className="flex-row items-center justify-between" style={{ paddingHorizontal: s.px(22), paddingTop: s.px(17), paddingBottom: s.px(12) }}>
            <View style={{ gap: 2 }}>
              <View className="flex-row items-center" style={{ gap: s.px(8) }}>
                <View style={{ width: s.px(7), height: s.px(7), borderRadius: s.px(4), backgroundColor: colors.primary }} />
                <Text className="font-bold text-foreground" style={{ fontSize: s.type(22, 12), letterSpacing: 1.6 }}>NEXOR AUDIO</Text>
              </View>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.3 }}>Seu som. Sua experiência.</Text>
            </View>
            <RoundButton size={48} icon="slider.horizontal.3" android="equalizer" label="Abrir equalizador" onPress={() => setEqualizerOpen(true)} />
          </View>

          {track ? (
            <View className="flex-1 justify-between" style={{ paddingHorizontal: s.px(22), paddingBottom: s.px(17), minHeight: 0, paddingTop: s.px(3) }}>
              <View className="flex-1 items-center justify-center" style={{ minHeight: 0, gap: s.px(10) }}>
                <View className="items-center justify-center bg-secondary border-hairline border-border overflow-hidden" style={{ width: "88%", maxWidth: 460, aspectRatio: 1, maxHeight: "76%", borderRadius: s.px(30), elevation: 14, shadowColor: "#000000", shadowOpacity: 0.24, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } }}>
                  {art ? <Image source={{ uri: art }} contentFit="cover" style={{ width: "100%", height: "100%" }} onError={() => setBrokenCover(art)} /> : (
                    <View className="flex-1 items-center justify-center" style={{ width: "100%", height: "100%", backgroundColor: colors.secondary }}>
                      <Icon name="waveform" size={s.px(76)} color={colors.primary} />
                    </View>
                  )}
                </View>
                <View className="items-center" style={{ width: "100%", gap: s.px(3) }}>
                  <Text className="font-bold text-foreground text-center" numberOfLines={2} style={{ fontSize: titleSize, lineHeight: titleSize * 1.15, letterSpacing: 0.2 }}>{trackTitle(track.name)}</Text>
                  <Text className="text-muted-foreground text-center" numberOfLines={1} style={{ fontSize: s.type(18, 11) }}>{track.folderName}</Text>
                  <View className="flex-row items-center bg-secondary border-hairline border-border" style={{ borderRadius: 20, paddingHorizontal: s.px(13), paddingVertical: s.px(6), marginTop: s.px(5), gap: s.px(7) }}>
                    <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: state.playing ? colors.primary : colors.muted }} />
                    <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9) }}>{state.playing ? "TOCANDO AGORA" : "EM PAUSA"} · {state.cursor + 1}/{music.queue.length}</Text>
                  </View>
                </View>
              </View>
              <View style={{ gap: s.px(8) }}>
                <SeekBar onSeek={music.seek} />
                <View className="flex-row items-center justify-center bg-secondary" style={{ gap: s.px(9), paddingHorizontal: s.px(8), paddingVertical: s.px(7), borderRadius: 999 }}>
                  <RoundButton size={46} icon="shuffle" label="Aleatório" selected={state.shuffle} onPress={music.shuffle} />
                  <RoundButton size={52} icon="backward.end.fill" label="Anterior" onPress={music.back} />
                  <RoundButton size={76} selected icon={state.playing ? "pause.fill" : "play.fill"} label={state.playing ? "Pausar" : "Tocar"} onPress={() => music.toggle()} />
                  <RoundButton size={52} icon="forward.end.fill" label="Próxima" onPress={music.skip} />
                  <RoundButton size={46} icon={state.repeat === "one" ? "repeat.1" : "repeat"} android={state.repeat === "one" ? "repeat_one" : undefined} label={repeatLabel} selected={state.repeat !== "off"} onPress={music.repeat} />
                </View>
              </View>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center" style={{ paddingHorizontal: s.px(24), gap: s.px(12) }}>
              <View className="items-center justify-center bg-secondary border-hairline border-border overflow-hidden" style={{ width: "58%", maxWidth: 250, aspectRatio: 1, maxHeight: "48%", borderRadius: s.px(26) }}>
                <Icon name="waveform" size={s.px(76)} color={colors.primary} />
                <View className="flex-row items-end" style={{ height: s.px(24), gap: s.px(4), marginTop: s.px(8) }}>
                  {[9,17,23,14,20,11,18].map((height, index) => <View key={index} style={{ width: s.px(4), height: s.px(height), borderRadius: 3, backgroundColor: colors.primary, opacity: 0.45 + index * 0.07 }} />)}
                </View>
              </View>
              <Text className="font-bold text-foreground text-center" style={{ fontSize: s.type(28, 16) }}>Sua música começa aqui</Text>
              <Text className="text-muted-foreground text-center" style={{ fontSize: s.type(17, 11), lineHeight: s.type(17, 11) * 1.4 }}>Escolha uma faixa na biblioteca ao lado e aproveite o som.</Text>
              <View className="flex-row items-center bg-secondary" style={{ borderRadius: 24, paddingHorizontal: s.px(14), paddingVertical: s.px(7), gap: s.px(7), marginTop: s.px(3) }}>
                <Icon name="folder" size={s.px(17)} color={colors.primary} />
                <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9) }}>Biblioteca disponível ao lado</Text>
              </View>
            </View>
          )}
        </View>

        <View style={{ flex: 1.12, minWidth: 0 }}>
          <MusicPanel music={music} initialTab="pastas" onBack={() => {}} onSettings={() => {}} onPlayer={() => {}} embedded />
        </View>
      </View>
    </Panel>
  );
}
