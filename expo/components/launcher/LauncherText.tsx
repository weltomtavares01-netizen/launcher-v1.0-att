import { createContext, useContext, type ReactNode } from "react";
import { Text as NativeText, StyleSheet, type TextProps } from "react-native";
import { useFonts } from "expo-font";
import {
  Inter_400Regular,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import {
  Rajdhani_500Medium,
  Rajdhani_600SemiBold,
} from "@expo-google-fonts/rajdhani";
import {
  Orbitron_500Medium,
  Orbitron_600SemiBold,
} from "@expo-google-fonts/orbitron";
import {
  Exo2_400Regular,
  Exo2_600SemiBold,
} from "@expo-google-fonts/exo-2";
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_600SemiBold,
} from "@expo-google-fonts/space-grotesk";
import {
  Montserrat_400Regular,
  Montserrat_600SemiBold,
} from "@expo-google-fonts/montserrat";
import type { LauncherFontId } from "@/lib/personalization";

export const LAUNCHER_FONTS = [
  { id: "inter", name: "Inter", note: "Moderna e limpa", family: "Inter_400Regular" },
  { id: "rajdhani", name: "Rajdhani", note: "Painel esportivo", family: "Rajdhani_500Medium" },
  { id: "orbitron", name: "Orbitron", note: "Digital futurista", family: "Orbitron_500Medium" },
  { id: "exo2", name: "Exo 2", note: "Tecnológica", family: "Exo2_400Regular" },
  { id: "spaceGrotesk", name: "Space Grotesk", note: "Premium minimalista", family: "SpaceGrotesk_400Regular" },
  { id: "montserrat", name: "Montserrat", note: "Elegante e marcante", family: "Montserrat_400Regular" },
] as const;

const FONT_FACES: Record<LauncherFontId, { regular: string; semibold: string }> = {
  inter: { regular: "Inter_400Regular", semibold: "Inter_600SemiBold" },
  rajdhani: { regular: "Rajdhani_500Medium", semibold: "Rajdhani_600SemiBold" },
  orbitron: { regular: "Orbitron_500Medium", semibold: "Orbitron_600SemiBold" },
  exo2: { regular: "Exo2_400Regular", semibold: "Exo2_600SemiBold" },
  spaceGrotesk: { regular: "SpaceGrotesk_400Regular", semibold: "SpaceGrotesk_600SemiBold" },
  montserrat: { regular: "Montserrat_400Regular", semibold: "Montserrat_600SemiBold" },
};

const FONT_ASSETS = {
  Inter_400Regular,
  Inter_600SemiBold,
  Rajdhani_500Medium,
  Rajdhani_600SemiBold,
  Orbitron_500Medium,
  Orbitron_600SemiBold,
  Exo2_400Regular,
  Exo2_600SemiBold,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_600SemiBold,
  Montserrat_400Regular,
  Montserrat_600SemiBold,
};

const FontContext = createContext<{ family: LauncherFontId; scale: number; loaded: boolean }>({
  family: "inter",
  scale: 1,
  loaded: false,
});

export function fontFamilyFor(id: LauncherFontId, weight?: TextProps["style"] extends infer _T ? string : string) {
  const faces = FONT_FACES[id];
  return weight === "600" || weight === "700" || weight === "bold" ? faces.semibold : faces.regular;
}

export function useLauncherFont() {
  return useContext(FontContext);
}

export function LauncherFontScope({ family, scale, children }: { family: LauncherFontId; scale: number; children: ReactNode }) {
  const [loaded] = useFonts(FONT_ASSETS);
  return (
    <FontContext.Provider value={{ family, scale, loaded }}>
      {children}
    </FontContext.Provider>
  );
}

export function Text(props: TextProps) {
  const font = useContext(FontContext);
  const flat = StyleSheet.flatten(props.style);
  const size = typeof flat?.fontSize === "number" ? { fontSize: flat.fontSize * font.scale } : undefined;
  const weight = String(flat?.fontWeight ?? "400");
  const family = FONT_FACES[font.family][weight === "600" || weight === "700" || weight === "bold" ? "semibold" : "regular"];
  return (
    <NativeText
      {...props}
      style={[
        props.style,
        size,
        { fontFamily: font.loaded ? family : "sans-serif" },
      ]}
    />
  );
}
