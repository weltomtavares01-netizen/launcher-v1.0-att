import { requireNativeViewManager } from "expo-modules-core";
import { useMemo, type ComponentType } from "react";
import { getNativeDeviceProfile } from "@/lib/device-profile";
import { Platform, Text, View, type ViewProps } from "react-native";

type NativeClockProps = ViewProps & {
  time: string;
  date: string;
  clockSize: number;
  dateSize: number;
  clockColor: string;
  dateColor: string;
  clockWeight: string;
  alignment: string;
};

let NativeClockView: ComponentType<NativeClockProps> | null = null;
if (Platform.OS === "android") {
  try {
    NativeClockView = requireNativeViewManager<NativeClockProps>("NexorDeviceProfile", "NativeClockView");
  } catch {
    // Expo Go and older development builds do not contain this local native module.
  }
}

type Props = {
  time: string;
  date: string;
  clockSize: number;
  dateSize: number;
  clockColor: string;
  dateColor: string;
  height: number;
  clockWeight?: "thin" | "normal" | "medium" | "semibold";
  alignment?: "left" | "center" | "right";
};

export function NativeClock({ time, date, clockSize, dateSize, clockColor, dateColor, height, clockWeight = "thin", alignment = "left" }: Props) {
  const style = useMemo(() => ({ height }), [height]);
  const nativeProfile = useMemo(() => getNativeDeviceProfile(), []);

  if (NativeClockView && nativeProfile) {
    return (
      <NativeClockView
        accessibilityLabel={`${time}, ${date}`}
        time={time}
        date={date}
        clockSize={clockSize}
        dateSize={dateSize}
        clockColor={clockColor}
        dateColor={dateColor}
        clockWeight={clockWeight}
        alignment={alignment}
        style={style}
      />
    );
  }

  return (
    <View style={style}>
      <Text
        accessibilityRole="header"
        style={{ color: clockColor, fontSize: clockSize, lineHeight: clockSize * 1.17, fontWeight: clockWeight === "thin" ? "200" : clockWeight === "medium" ? "500" : clockWeight === "semibold" ? "600" : "400", letterSpacing: -3, fontVariant: ["tabular-nums"], textAlign: alignment }}
      >
        {time}
      </Text>
      <Text style={{ color: dateColor, fontSize: dateSize, lineHeight: dateSize * 1.3, textAlign: alignment }}>
        {date}
      </Text>
    </View>
  );
}
