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
import { Icon, Panel, RoundButton, TextButton } from "./ui";

function SeekBar({ onSeek }: { onSeek: (fraction: number) => void }) {
  const { position, duration } = useProgress();
  return <SeekTrack position={position} duration={duration} label="Posição na música" onSeek={onSeek} />;
}

/** Player on the left and the music library on the right, together on one landscape screen. */
export function NowPlayingPanel({ music, onBack, onLibrary }: { music: Music; onBack: () => void; onLibrary: () => void }) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state } = music;
  const [brokenCover, setBrokenCover] = useState<string | null>(null);
  const [coverSide, setCoverSide] = useState(0);
  const [equalizerOpen, setEqualizerOpen] = useState(false);
  const art = music.cover && music.cover !== brokenCover ? music.cover : null;
  const repeatLabel = state.repeat === "off" ? "Repetição desligada" : state.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const title = s.type(36, 16);
  const line = s.type(21, 12);

  if (equalizerOpen) return <EqualizerPanel onBack={() => setEqualizerOpen(false)} />;

  return (
    <Panel title="Reprodutor de música" onBack={onBack}>
      <View className="flex-1 flex-row" style={{ gap: s.px(16), minHeight: 0 }}>
        <View className="flex-1 justify-between bg-card border-hairline border-border" style={{ flex: 0.9, minWidth: 0, borderRadius: s.px(26), padding: s.px(18) }}>
          <View className="flex-row items-center justify-between" style={{ gap: s.px(8) }}>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(25, 14) }}>Tocando agora</Text>
            <RoundButton size={58} icon="slider.horizontal.3" android="equalizer" label="Equalizador" onPress={() => setEqualizerOpen(true)} />
          </View>
          {track ? (
            <View className="flex-1 justify-between" style={{ minHeight: 0 }}>
              <View className="flex-1 flex-row items-center" style={{ gap: s.px(14), minHeight: 0 }} onLayout={(event) => setCoverSide(Math.max(0, Math.floor(Math.min(event.nativeEvent.layout.height * 0.72, event.nativeEvent.layout.width * 0.42))))}>
                <View className="items-center justify-center overflow-hidden bg-secondary border-hairline border-border" style={{ width: coverSide, height: coverSide, borderRadius: s.px(18) }}>
                  {art ? <Image source={{ uri: art }} contentFit="cover" style={{ width: coverSide, height: coverSide }} onError={() => setBrokenCover(art)} /> : <Icon name="music.note" size={Math.max(24, coverSide * 0.4)} color={colors.primary} />}
                </View>
                <View className="flex-1" style={{ gap: s.px(6), minWidth: 0 }}>
                  <Text className="font-semibold text-foreground" numberOfLines={2} style={{ fontSize: title, lineHeight: title * 1.2 }}>{trackTitle(track.name)}</Text>
                  <Text className="text-muted-foreground" numberOfLines={2} style={{ fontSize: line }}>{track.folderName}</Text>
                  <Text className="text-muted-foreground" style={{ fontSize: s.type(18, 11) }}>Faixa {state.cursor + 1} de {music.queue.length}</Text>
                </View>
              </View>
              <SeekBar onSeek={music.seek} />
              <View className="flex-row items-center justify-between" style={{ gap: s.px(3) }}>
                <RoundButton size={56} icon="shuffle" label="Aleatório" selected={state.shuffle} onPress={music.shuffle} />
                <RoundButton size={64} icon="backward.end.fill" label="Anterior" onPress={music.back} />
                <RoundButton size={82} selected icon={state.playing ? "pause.fill" : "play.fill"} label={state.playing ? "Pausar" : "Tocar"} onPress={() => music.toggle()} />
                <RoundButton size={64} icon="forward.end.fill" label="Próxima" onPress={music.skip} />
                <RoundButton size={56} icon={state.repeat === "one" ? "repeat.1" : "repeat"} android={state.repeat === "one" ? "repeat_one" : undefined} label={repeatLabel} selected={state.repeat !== "off"} onPress={music.repeat} />
              </View>
            </View>
          ) : (
            <View className="flex-1 items-center justify-center" style={{ gap: s.px(14) }}>
              <View className="items-center justify-center rounded-full bg-secondary" style={{ width: s.px(104), height: s.px(104) }}>
                <Icon name="music.note" size={s.px(50)} color={colors.mutedForeground} />
              </View>
              <Text className="font-semibold text-foreground text-center" style={{ fontSize: s.type(25, 14) }}>Nenhuma música selecionada</Text>
              <Text className="text-muted-foreground text-center" style={{ fontSize: s.type(18, 11) }}>Escolha uma faixa na biblioteca ao lado.</Text>
              <TextButton label="Ver músicas" primary onPress={onLibrary} />
            </View>
          )}
        </View>
        <View style={{ flex: 1.1, minWidth: 0 }}>
          <MusicPanel music={music} initialTab="pastas" onBack={() => {}} onSettings={() => {}} onPlayer={() => {}} embedded />
        </View>
      </View>
    </Panel>
  );
}
