import { requireNativeViewManager } from "expo-modules-core";
import { useMemo, type ComponentType } from "react";
import { getNativeDeviceProfile } from "@/lib/device-profile";
import { Platform, View, type ViewProps } from "react-native";
import { Text, useLauncherFont } from "./LauncherText";

type NativeClockProps = ViewProps & {
  time: string;
  date: string;
  clockSize: number;
  dateSize: number;
  clockColor: string;
  dateColor: string;
  clockWeight: string;
  alignment: string;
  orientation: string;
  horizontalGap: number;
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
  orientation?: "vertical" | "horizontal";
  horizontalGap?: number;
  width?: number;
};

export function NativeClock({ time, date, clockSize, dateSize, clockColor, dateColor, height, clockWeight = "thin", alignment = "left", orientation = "vertical", horizontalGap = 0, width }: Props) {
  const style = useMemo(() => ({ height, width, flex: orientation === "horizontal" && width === undefined ? 1 : undefined }), [height, width, orientation]);
  const nativeProfile = useMemo(() => getNativeDeviceProfile(), []);
  const font = useLauncherFont();

  if (NativeClockView && nativeProfile && !font.loaded) {
    return (
      <NativeClockView
        accessibilityLabel={`${time}, ${date}`}
        time={time}
        date={date}
        clockSize={clockSize * font.scale}
        dateSize={dateSize * font.scale}
        clockColor={clockColor}
        dateColor={dateColor}
        clockWeight={clockWeight}
        alignment={alignment}
        orientation={orientation}
        horizontalGap={horizontalGap}
        style={style}
      />
    );
  }

  if (orientation === "horizontal") {
    return (
      <View style={[style, { flexDirection: "row", alignItems: "baseline" }]}>
        <Text accessibilityRole="header" style={{ color: clockColor, fontSize: clockSize, lineHeight: clockSize * 1.17, fontWeight: clockWeight === "thin" ? "200" : clockWeight === "medium" ? "500" : clockWeight === "semibold" ? "600" : "400", letterSpacing: -3, fontVariant: ["tabular-nums"] }}>{time}</Text>
        <Text numberOfLines={1} style={{ color: dateColor, fontSize: dateSize, lineHeight: dateSize * 1.3, marginLeft: horizontalGap, flexShrink: 1 }}>{date}</Text>
      </View>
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
