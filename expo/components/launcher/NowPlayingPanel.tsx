import { Image } from "expo-image";
import { useState } from "react";
import { Text, View } from "react-native";

import { trackTitle } from "@/lib/media-files";
import { useThemeColors } from "@/lib/theme";
import { type Music, useProgress } from "@/lib/use-music";

import { useScale } from "./scale";
import { SeekTrack } from "./SeekTrack";
import { EqualizerPanel } from "./EqualizerPanel";
import { Empty, Icon, Panel, RoundButton, TextButton } from "./ui";

/** It alone follows each second of the song. */
function SeekBar({ onSeek }: { onSeek: (fraction: number) => void }) {
  const { position, duration } = useProgress();
  return <SeekTrack position={position} duration={duration} label="Posição na música" onSeek={onSeek} />;
}

/** The player opened from the card on the home screen: the cover large, the song, where it is and every control. */
export function NowPlayingPanel({ music, onBack, onLibrary }: { music: Music; onBack: () => void; onLibrary: () => void }) {
  const s = useScale();
  const colors = useThemeColors();
  const { track, state } = music;
  // A cover that cannot be opened gives way to the note.
  const [brokenCover, setBrokenCover] = useState<string | null>(null);
  const [coverSide, setCoverSide] = useState(0);
  const [equalizerOpen, setEqualizerOpen] = useState(false);
  if (equalizerOpen) return <EqualizerPanel onBack={() => setEqualizerOpen(false)} />;
  const art = music.cover && music.cover !== brokenCover ? music.cover : null;
  const repeatLabel = state.repeat === "off" ? "Repetição desligada" : state.repeat === "all" ? "Repetir a fila" : "Repetir a faixa";
  const title = s.type(52, 20);
  const line = s.type(28, 14);

  return (
    <Panel title="Tocando agora" onBack={onBack} actions={<View className="flex-row items-center" style={{ gap: s.px(12) }}><RoundButton icon="slider.horizontal.3" android="equalizer" label="Equalizador" onPress={() => setEqualizerOpen(true)} /><RoundButton icon="music.note.list" android="queue_music" label="Abrir as músicas" onPress={onLibrary} /></View>}>
      {track ? (
        <View
          className="flex-1 flex-row items-center"
          style={{ gap: s.px(56), paddingBottom: s.px(8) }}
          onLayout={(event) => setCoverSide(Math.round(Math.min(event.nativeEvent.layout.height, event.nativeEvent.layout.width * 0.42)))}
        >
          {/* The cover takes the height there is and stays square. */}
          <View
            className="items-center justify-center overflow-hidden border-hairline border-border bg-secondary"
            style={{ width: coverSide, height: coverSide, borderRadius: s.px(32) }}
          >
            {art ? (
              <Image source={{ uri: art }} contentFit="cover" style={{ width: coverSide, height: coverSide }} accessibilityLabel="Capa" onError={() => setBrokenCover(art)} />
            ) : coverSide > 0 ? (
              <Icon name="music.note" size={coverSide * 0.4} color={colors.primary} />
            ) : undefined}
          </View>

          <View className="flex-1 justify-between" style={{ alignSelf: "stretch" }}>
            <View style={{ gap: s.px(8), paddingTop: s.px(12) }}>
              <Text className="font-semibold text-foreground" numberOfLines={2} style={{ fontSize: title, lineHeight: title * 1.2 }}>
                {trackTitle(track.name)}
              </Text>
              <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: line, lineHeight: line * 1.3 }}>
                {track.folderName}
              </Text>
              <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(22, 12), lineHeight: s.type(22, 12) * 1.3, fontVariant: ["tabular-nums"] }}>
                Faixa {state.cursor + 1} de {music.queue.length}
              </Text>
            </View>

            <View className="flex-1" />

            <SeekBar onSeek={music.seek} />

            <View className="flex-row items-center justify-between">
              <RoundButton icon="shuffle" label="Aleatório" selected={state.shuffle} onPress={music.shuffle} />
              <RoundButton size={96} icon="backward.end.fill" label="Anterior" onPress={music.back} />
              <RoundButton size={128} selected icon={state.playing ? "pause.fill" : "play.fill"} label={state.playing ? "Pausar" : "Tocar"} onPress={() => music.toggle()} />
              <RoundButton size={96} icon="forward.end.fill" label="Próxima" onPress={music.skip} />
              <RoundButton
                icon={state.repeat === "one" ? "repeat.1" : "repeat"}
                android={state.repeat === "one" ? "repeat_one" : undefined}
                label={repeatLabel}
                selected={state.repeat !== "off"}
                onPress={music.repeat}
              />
            </View>
          </View>
        </View>
      ) : (
        <Empty message="Nenhuma música tocando." action={<TextButton primary label="Escolher uma música" onPress={onLibrary} />} />
      )}
    </Panel>
  );
}
