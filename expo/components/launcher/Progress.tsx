import { memo } from "react";
import { Text, View } from "react-native";

import { useProgress } from "@/lib/use-music";

import { useScale } from "./scale";

function clockTime(seconds: number) {
  return String(Math.floor(seconds / 60)) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
}

function ProgressBar({ position, duration }: { position: number; duration: number }) {
  const { px, type } = useScale();
  const done = duration > 0 ? Math.min(1, position / duration) : 0;
  return (
    <View>
      <View className="overflow-hidden bg-secondary" style={{ height: Math.max(3, px(6)), borderRadius: px(3) }}>
        <View className="h-full bg-primary" style={{ width: String(done * 100) + "%", borderRadius: px(3) }} />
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
}

const LiveProgress = memo(function LiveProgress() {
  const progress = useProgress();
  return <ProgressBar position={progress.position} duration={progress.duration} />;
});

const FrozenProgress = memo(function FrozenProgress() {
  return <ProgressBar position={0} duration={0} />;
});

/** The live HOME follows playback; its personalization preview keeps the same bar frozen. */
export const Progress = memo(function Progress({ frozen = false }: { frozen?: boolean }) {
  return frozen ? <FrozenProgress /> : <LiveProgress />;
});
