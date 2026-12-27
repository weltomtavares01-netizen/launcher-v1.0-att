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
};

let NativeClockView: ComponentType<NativeClockProps> | null = null;
if (Platform.OS === "android") {
  try {
    NativeClockView = requireNativeViewManager<NativeClockProps>("NexorDeviceProfile");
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
};

export function NativeClock({ time, date, clockSize, dateSize, clockColor, dateColor, height }: Props) {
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
        style={style}
      />
    );
  }

  return (
    <View style={style}>
      <Text
        accessibilityRole="header"
        style={{ color: clockColor, fontSize: clockSize, lineHeight: clockSize * 1.17, fontWeight: "200", letterSpacing: -3, fontVariant: ["tabular-nums"] }}
      >
        {time}
      </Text>
      <Text style={{ color: dateColor, fontSize: dateSize, lineHeight: dateSize * 1.3 }}>
        {date}
      </Text>
    </View>
  );
}
