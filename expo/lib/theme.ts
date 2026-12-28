import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { createContext, useContext, useSyncExternalStore } from "react";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Idea: a car's instrument cluster at night — everything readable at a glance, one cold backlight blue, motion that settles.
// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#0b121c",
    foreground: "#f2f6fa",
    card: "#141e2c",
    cardForeground: "#f2f6fa",
    primary: "#9cc3ee",
    primaryForeground: "#0b121c",
    secondary: "#1c293b",
    secondaryForeground: "#f2f6fa",
    muted: "#1c293b",
    mutedForeground: "#93a4b8",
    destructive: "#ff6961",
    destructiveForeground: "#0b121c",
    border: "#263448",
    input: "#1c293b",
  },
  dark: {
    background: "#0b121c",
    foreground: "#f2f6fa",
    card: "#141e2c",
    cardForeground: "#f2f6fa",
    primary: "#9cc3ee",
    primaryForeground: "#0b121c",
    secondary: "#1c293b",
    secondaryForeground: "#f2f6fa",
    muted: "#1c293b",
    mutedForeground: "#93a4b8",
    destructive: "#ff6961",
    destructiveForeground: "#0b121c",
    border: "#263448",
    input: "#1c293b",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = { [Key in keyof (typeof palette)[ColorScheme]]: string } & { customButtons?: boolean };

// The theme the owner chose in Personalização; null until one is applied, when the palette above is used.
let chosen: ThemeColors | null = null;
const listeners = new Set<() => void>();

/** Makes `colors` what `useThemeColors` returns everywhere; the style sheet's variables are set by the home screen. */
export function setThemeColors(colors: ThemeColors | null) {
  if (chosen === colors) return;
  chosen = colors;
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

// Colors for one part of the screen only: the preview of a theme that has not been chosen yet.
const Scope = createContext<ThemeColors | null>(null);
/** Everything inside reads `value` from `useThemeColors` instead of the chosen theme; pair it with `themeVarsOf`. */
export const ThemeColorsScope = Scope.Provider;

export function useThemeColors(): ThemeColors {
  const fallback = palette[useAppColorScheme()];
  const scoped = useContext(Scope);
  const picked = useSyncExternalStore(subscribe, () => chosen, () => chosen);
  return scoped ?? picked ?? fallback;
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
