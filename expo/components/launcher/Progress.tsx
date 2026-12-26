import { memo } from "react";
import { Text, View } from "react-native";

import { useProgress } from "@/lib/use-music";

import { useScale } from "./scale";

function clockTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
}

/** The bar and the two times: the only part of the home screen that follows each second of the song. */
export const Progress = memo(function Progress() {
  const { px, type } = useScale();
  const { position, duration } = useProgress();
  const done = duration > 0 ? Math.min(1, position / duration) : 0;
  return (
    <View>
      <View className="overflow-hidden bg-secondary" style={{ height: Math.max(3, px(6)), borderRadius: px(3) }}>
        <View className="h-full bg-primary" style={{ width: `${done * 100}%`, borderRadius: px(3) }} />
      </View>
      <View className="flex-row justify-between" style={{ marginTop: px(8) }}>
        <Text className="text-muted-foreground" style={{ fontSize: type(20, 11), fontVariant: ["tabular-nums"] }}>
          {clockTime(position)}
        </Text>
        <Text className="text-muted-foreground" style={{ fontSize: type(20, 11), fontVariant: ["tabular-nums"] }}>
          {clockTime(duration)}
        </Text>
      </View>
    </View>
  );
});
