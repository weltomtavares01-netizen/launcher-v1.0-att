import { useEffect, useRef } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming } from "react-native-reanimated";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import type { Brand } from "@/lib/brands";
import type { ThemeColors } from "@/lib/personalization";
import { hairline } from "@/lib/theme";

import { BrandLogo } from "./BrandMark";
import { useScale } from "./scale";

/** Two seconds in all: how long the mark stays before the home screen shows, and how long the lift takes. */
const HOLD = 1580;
const LIFT = 420;

/**
 * What shows when the launcher starts and each time HOME brings it back, as the car is turned on: the chosen maker's mark lights up over the theme's
 * dark ground, the vehicle's name follows, and the whole lifts off the home screen. A touch lifts it at once.
 * It takes the theme's colors as given: it is drawn before the style sheet's variables follow the saved theme.
 */
export function StartScreen({
  brand,
  vehicle,
  colors,
  ready,
  onDone,
}: {
  brand: Brand | null;
  vehicle: string;
  colors: ThemeColors;
  /** False while the saved choices are still being read: the ground shows, the mark waits. */
  ready: boolean;
  onDone: () => void;
}) {
  const s = useScale();
  const mark = useSharedValue(0);
  const line = useSharedValue(0);
  const name = useSharedValue(0);
  const veil = useSharedValue(1);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const done = useRef(onDone);
  done.current = onDone;
  const nothing = !brand && !vehicle;

  const lift = (after: number, duration: number) => {
    if (timer.current) clearTimeout(timer.current);
    veil.value = withDelay(after, withTiming(0, { duration, easing: Easing.out(Easing.cubic) }));
    timer.current = setTimeout(() => done.current(), after + duration);
  };

  useEffect(() => {
    if (!ready) return;
    if (nothing) {
      lift(0, 200);
    } else {
      mark.value = withSpring(1, { dampingRatio: 0.9, duration: 900 });
      line.value = withDelay(300, withTiming(1, { duration: 520, easing: Easing.out(Easing.cubic) }));
      name.value = withDelay(480, withSpring(1, { dampingRatio: 1, duration: 600 }));
      lift(HOLD, LIFT);
    }
    // Started once, when the saved choices arrive.
  }, [ready]);

  // A lift still waiting when this opening is replaced by the next one never reports itself done.
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.value }));
  const glowStyle = useAnimatedStyle(() => ({ opacity: mark.value }));
  const markStyle = useAnimatedStyle(() => ({ opacity: mark.value, transform: [{ scale: 0.84 + 0.16 * mark.value }] }));
  const lineStyle = useAnimatedStyle(() => ({ opacity: line.value, transform: [{ scaleX: line.value }] }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: name.value, transform: [{ translateY: (1 - name.value) * 10 }] }));

  const logo = s.px(230);
  const glow = s.px(640);
  const size = s.type(34, 16);
  const spacing = size * 0.42;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, veilStyle]}>
      <Pressable
        className="flex-1 items-center justify-center"
        style={{ backgroundColor: colors.background }}
        accessibilityRole="button"
        accessibilityLabel="Abrir a tela inicial"
        onPress={() => lift(0, 180)}
      >
        {ready && !nothing ? (
          <>
            {/* The light behind the mark, in the theme's accent. */}
            <Animated.View style={[{ position: "absolute", width: glow, height: glow }, glowStyle]} accessible={false}>
              <Svg width={glow} height={glow}>
                <Defs>
                  <RadialGradient id="luz" cx="50%" cy="50%" r="50%">
                    <Stop offset="0" stopColor={colors.primary} stopOpacity={0.26} />
                    <Stop offset="0.55" stopColor={colors.primary} stopOpacity={0.07} />
                    <Stop offset="1" stopColor={colors.primary} stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={glow / 2} cy={glow / 2} r={glow / 2} fill="url(#luz)" />
              </Svg>
            </Animated.View>
            <View className="items-center" accessibilityLabel={[brand?.name, vehicle].filter(Boolean).join(" ")}>
              {brand ? (
                <Animated.View style={markStyle}>
                  <BrandLogo brand={brand} size={logo} color={colors.foreground} />
                </Animated.View>
              ) : undefined}
              {brand && vehicle ? (
                <Animated.View
                  style={[{ width: s.px(200), height: Math.max(1, hairline * 2), marginTop: s.px(36), backgroundColor: colors.mutedForeground }, lineStyle]}
                />
              ) : undefined}
              {vehicle ? (
                <Animated.View style={[{ marginTop: brand ? s.px(24) : 0 }, nameStyle]}>
                  {/* The spacing after the last letter is given back on the left, so the name sits under the mark. */}
                  <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: size, lineHeight: size * 1.3, fontWeight: "500", letterSpacing: spacing, paddingLeft: spacing }}>
                    {vehicle}
                  </Text>
                </Animated.View>
              ) : undefined}
            </View>
          </>
        ) : undefined}
      </Pressable>
    </Animated.View>
  );
}
