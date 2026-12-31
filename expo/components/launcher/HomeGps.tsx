import { memo } from "react";
import { View } from "react-native";
import type { HomeProps } from "./home";
import { useThemeColors } from "@/lib/theme";
import { Text } from "./LauncherText";

/** Honest fallback for platforms/builds that do not contain the native MapLibre module. */
export const HomeGps = memo(function HomeGps({ hidden }: HomeProps) {
  const colors = useThemeColors();
  return (
    <View style={{ flex: 1, display: hidden ? "none" : "flex", alignItems: "center", justifyContent: "center", backgroundColor: colors.background, padding: 32 }}>
      <Text style={{ color: colors.foreground, fontSize: 24, fontWeight: "700", textAlign: "center" }}>Nexor Drive GPS</Text>
      <Text style={{ color: colors.mutedForeground, fontSize: 15, textAlign: "center", marginTop: 12 }}>O mapa integrado está disponível na versão Android instalada com o módulo MapLibre. Esta prévia não simula GPS nem mapas offline.</Text>
    </View>
  );
});
