import { createContext, useContext, type ReactNode } from "react";
import { Text as NativeText, StyleSheet, type TextProps } from "react-native";
import type { LauncherFontId } from "@/lib/personalization";

export const LAUNCHER_FONTS = [
  { id: "sans-serif", name: "Moderna", note: "Roboto limpa" },
  { id: "sans-serif-medium", name: "Forte", note: "Mais encorpada" },
  { id: "sans-serif-condensed", name: "Compacta", note: "Estilo painel" },
  { id: "sans-serif-light", name: "Leve", note: "Traço delicado" },
  { id: "serif", name: "Clássica", note: "Com serifa" },
  { id: "monospace", name: "Técnica", note: "Visual digital" },
] as const;


const FontContext = createContext<{ family: LauncherFontId; scale: number }>({ family: "sans-serif", scale: 1 });

export function useLauncherFont() { return useContext(FontContext); }

export function LauncherFontScope({ family, scale, children }: { family: LauncherFontId; scale: number; children: ReactNode }) {
  return <FontContext.Provider value={{ family, scale }}>{children}</FontContext.Provider>;
}

export function Text(props: TextProps) {
  const font = useContext(FontContext);
  const flat = StyleSheet.flatten(props.style);
  const size = typeof flat?.fontSize === "number" ? { fontSize: flat.fontSize * font.scale } : undefined;
  return <NativeText {...props} style={[props.style, size, { fontFamily: font.family }]} />;
}
