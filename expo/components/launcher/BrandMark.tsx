import { View } from "react-native";
import { Text } from "./LauncherText";
import Svg, { Path } from "react-native-svg";

import type { Brand } from "@/lib/brands";
import { hairline, useThemeColors } from "@/lib/theme";

import { useScale } from "./scale";

export function BrandLogo({ brand, size, color }: { brand: Brand; size: number; color: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" accessibilityLabel={brand.name}>
      <Path d={brand.path} fill={color} />
    </Svg>
  );
}

/** The maker's mark, a hairline and the vehicle's name, as they sit at the foot of the home screen. */
export function BrandMark({ brand, vehicle }: { brand: Brand | null; vehicle: string }) {
  const s = useScale();
  const colors = useThemeColors();
  if (!brand && !vehicle) return undefined;
  const size = s.type(22, 12);
  return (
    <View className="flex-row items-center" style={{ gap: s.px(24) }} accessibilityLabel={[brand?.name, vehicle].filter(Boolean).join(" ")}>
      {brand ? <BrandLogo brand={brand} size={s.px(60)} color={colors.foreground} /> : undefined}
      {brand && vehicle ? <View style={{ width: Math.max(1, hairline * 2), height: s.px(44), backgroundColor: colors.mutedForeground }} /> : undefined}
      {vehicle ? (
        <Text className="font-medium text-foreground" numberOfLines={1} style={{ color: colors.customButtons ? colors.primary : colors.foreground, fontSize: size, lineHeight: size * 1.3, letterSpacing: size * 0.28 }}>
          {vehicle}
        </Text>
      ) : undefined}
    </View>
  );
}
