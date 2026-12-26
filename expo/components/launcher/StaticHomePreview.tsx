import { Image } from "expo-image";
import { memo } from "react";
import type { ImageSourcePropType } from "react-native";
import { Text, View } from "react-native";

import type { LayoutId, ThemeColors } from "@/lib/personalization";

type Props = {
  layout: LayoutId;
  wallpaper: ImageSourcePropType | null;
  wallpaperFit: "cover" | "fill";
  colors: ThemeColors;
  vehicle: string;
  brandName: string | null;
};

function TileGrid({ colors, columns = 3 }: { colors: ThemeColors; columns?: number }) {
  return (
    <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", alignContent: "space-between", gap: 5 }}>
      {Array.from({ length: 9 }, (_, index) => (
        <View key={index} style={{ width: columns === 3 ? "31%" : "18%", height: "30%", alignItems: "center", justifyContent: "center", gap: 4 }}>
          <View style={{ width: 25, height: 25, maxWidth: "85%", aspectRatio: 1, borderRadius: 7, backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }} />
          <View style={{ width: "68%", height: 3, borderRadius: 2, backgroundColor: colors.foreground, opacity: 0.62 }} />
        </View>
      ))}
    </View>
  );
}

export const StaticHomePreview = memo(StaticHomePreviewView);

function PlayerCard({ colors, horizontal = false }: { colors: ThemeColors; horizontal?: boolean }) {
  return (
    <View style={{ flex: 1, minWidth: 0, minHeight: 0, flexDirection: horizontal ? "row" : "column", alignItems: "center", justifyContent: "center", gap: 8, padding: 9, borderRadius: 9, backgroundColor: colors.card + "D9", borderWidth: 1, borderColor: colors.border }}>
      <View style={{ width: horizontal ? 42 : "42%", maxWidth: 54, aspectRatio: 1, borderRadius: 7, backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}>
        <View style={{ width: "35%", height: "35%", borderRadius: 5, borderWidth: 2, borderColor: colors.primary }} />
      </View>
      <View style={{ flex: 1, width: "100%", minWidth: 0, gap: 5 }}>
        <View style={{ width: "74%", height: 5, borderRadius: 3, backgroundColor: colors.foreground, opacity: 0.84 }} />
        <View style={{ width: "48%", height: 4, borderRadius: 3, backgroundColor: colors.mutedForeground, opacity: 0.8 }} />
        <View style={{ height: 3, borderRadius: 2, marginTop: 4, backgroundColor: colors.primary, opacity: 0.7 }} />
        <View style={{ flexDirection: "row", justifyContent: "center", gap: 12, marginTop: 3 }}>
          {[0, 1, 2].map((item) => <View key={item} style={{ width: 7, height: 7, borderRadius: 5, backgroundColor: colors.foreground, opacity: 0.8 }} />)}
        </View>
      </View>
    </View>
  );
}

function Clock({ colors, large = false }: { colors: ThemeColors; large?: boolean }) {
  return (
    <View style={{ gap: 3 }}>
      <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: large ? 30 : 19, lineHeight: large ? 34 : 23, fontWeight: "300", letterSpacing: -1 }}>12:45</Text>
      <View style={{ width: "76%", height: 3, borderRadius: 2, backgroundColor: colors.mutedForeground, opacity: 0.7 }} />
    </View>
  );
}

function StaticHomePreviewView({ layout, wallpaper, wallpaperFit, colors, vehicle, brandName }: Props) {
  const title = vehicle || brandName || "NEXOR";
  const topLine = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
      <Clock colors={colors} />
      <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: 11, fontWeight: "600", letterSpacing: 1.2, maxWidth: "55%" }}>{title.toUpperCase()}</Text>
    </View>
  );
  const footer = (
    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 }}>
      <View style={{ width: "24%", height: 4, borderRadius: 3, backgroundColor: colors.foreground, opacity: 0.54 }} />
      <View style={{ flexDirection: "row", gap: 5 }}>
        {[0, 1, 2, 3, 4].map((item) => <View key={item} style={{ width: 15, height: 15, borderRadius: 5, backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }} />)}
      </View>
      <View style={{ width: 34, height: 4, borderRadius: 3, backgroundColor: colors.primary }} />
    </View>
  );

  return (
    <View
      accessible
      accessibilityLabel={`Prévia estática do layout ${layout}, sem controles ativos`}
      pointerEvents="none"
      style={{ width: "100%", aspectRatio: 16 / 9, overflow: "hidden", borderRadius: 9, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.background }}
    >
      {wallpaper ? (
        <Image
          source={wallpaper}
          contentFit={wallpaperFit}
          cachePolicy="disk"
          priority="low"
          transition={0}
          style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0 }}
          accessible={false}
        />
      ) : null}
      <View style={{ position: "absolute", left: 0, right: 0, top: 0, bottom: 0, backgroundColor: colors.background + (wallpaper ? "55" : "00") }} />
      <View style={{ flex: 1, padding: 13, gap: 9 }}>
        {layout === "classico" ? (
          <>
            <View style={{ flex: 1, flexDirection: "row", gap: 10 }}>
              <View style={{ flex: 1, gap: 8 }}>
                <Clock colors={colors} large />
                <PlayerCard colors={colors} horizontal />
              </View>
              <View style={{ flex: 1.12, padding: 6, borderRadius: 9, backgroundColor: colors.card + "B8" }}>
                <TileGrid colors={colors} />
              </View>
            </View>
            {footer}
          </>
        ) : layout === "console" ? (
          <>
            {topLine}
            <View style={{ flex: 1, flexDirection: "row", gap: 9 }}>
              <PlayerCard colors={colors} horizontal />
              <View style={{ width: "18%", justifyContent: "space-around", alignItems: "center", borderRadius: 9, backgroundColor: colors.card + "B8" }}>
                {["+", "−", "♪"].map((item) => <Text key={item} style={{ color: colors.foreground, fontSize: 17, fontWeight: "600" }}>{item}</Text>)}
              </View>
            </View>
            {footer}
          </>
        ) : layout === "minimo" ? (
          <>
            {topLine}
            <View style={{ flex: 1, alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Clock colors={colors} large />
              <View style={{ width: "60%", height: 36 }}>
                <PlayerCard colors={colors} horizontal />
              </View>
            </View>
            {footer}
          </>
        ) : layout === "painel" ? (
          <>
            <View style={{ flex: 1, flexDirection: "row", gap: 9 }}>
              <View style={{ width: "13%", borderRadius: 9, backgroundColor: colors.card + "C8", alignItems: "center", justifyContent: "space-around", padding: 5 }}>
                <Clock colors={colors} />
                <Text style={{ color: colors.foreground, fontSize: 16 }}>−</Text>
                <Text style={{ color: colors.foreground, fontSize: 16 }}>+</Text>
              </View>
              <View style={{ flex: 1, borderRadius: 9, padding: 7, backgroundColor: colors.card + "B8" }}>
                <TileGrid colors={colors} />
              </View>
              <View style={{ width: "28%" }}>
                <PlayerCard colors={colors} />
              </View>
            </View>
            {footer}
          </>
        ) : (
          <>
            {topLine}
            <View style={{ flex: 1, flexDirection: "row", gap: 9 }}>
              <View style={{ flex: 1.5, borderRadius: 9, padding: 7, backgroundColor: colors.card + "B8" }}>
                <TileGrid colors={colors} />
              </View>
              <View style={{ width: "31%" }}>
                <PlayerCard colors={colors} />
              </View>
            </View>
            {footer}
          </>
        )}
      </View>
    </View>
  );
}
