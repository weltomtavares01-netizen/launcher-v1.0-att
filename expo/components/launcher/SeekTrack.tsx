import { useState } from "react";
import { Pressable, Text, View } from "react-native";

import { clockTime } from "@/lib/media-files";

import { useScale } from "./scale";

/** The bar and the two times of a song or a video. A touch on it moves the playback there. */
export function SeekTrack({ position, duration, label, onSeek }: { position: number; duration: number; label: string; onSeek: (fraction: number) => void }) {
  const s = useScale();
  const [width, setWidth] = useState(0);
  const done = duration > 0 ? Math.min(1, position / duration) : 0;
  const time = s.type(24, 12);
  return (
    <View>
      <Pressable
        className="justify-center active:opacity-80"
        style={{ minHeight: s.tap(56) }}
        accessibilityRole="adjustable"
        accessibilityLabel={label}
        accessibilityValue={{ text: `${clockTime(position)} de ${clockTime(duration)}` }}
        disabled={duration <= 0}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onPress={(event) => {
          if (width > 0) onSeek(Math.min(1, Math.max(0, event.nativeEvent.locationX / width)));
        }}
      >
        <View className="overflow-hidden bg-secondary" style={{ height: Math.max(4, s.px(10)), borderRadius: s.px(5) }}>
          <View className="h-full bg-primary" style={{ width: `${done * 100}%`, borderRadius: s.px(5) }} />
        </View>
      </Pressable>
      <View className="flex-row justify-between">
        <Text className="text-muted-foreground" style={{ fontSize: time, fontVariant: ["tabular-nums"] }}>
          {clockTime(position)}
        </Text>
        <Text className="text-muted-foreground" style={{ fontSize: time, fontVariant: ["tabular-nums"] }}>
          {clockTime(duration)}
        </Text>
      </View>
    </View>
  );
}
