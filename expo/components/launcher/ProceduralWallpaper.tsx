import { LinearGradient } from "expo-linear-gradient";
import { memo } from "react";
import { StyleSheet, View } from "react-native";

import type { Mode, ThemeId } from "@/lib/personalization";

type WallpaperColors = readonly [string, string, string];

const BACKGROUNDS: Record<ThemeId, Record<Mode, WallpaperColors>> = {
  onda: {
    escuro: ["#020713", "#08234A", "#030A18"],
    claro: ["#F7FBFF", "#C6DDF7", "#EAF3FF"],
  },
  lamina: {
    escuro: ["#03070D", "#14243A", "#050A12"],
    claro: ["#FAFCFF", "#CFDDED", "#EEF3F9"],
  },
  colmeia: {
    escuro: ["#07090C", "#171B21", "#090B0E"],
    claro: ["#F8F9FA", "#D9DEE4", "#EEF0F3"],
  },
  seda: {
    escuro: ["#05080E", "#1A293B", "#080D16"],
    claro: ["#FBFCFE", "#D5DFEA", "#EDF1F6"],
  },
  brasa: {
    escuro: ["#090403", "#32100D", "#100706"],
    claro: ["#FFF9F6", "#F2D6CB", "#F8ECE7"],
  },
  ambar: {
    escuro: ["#090703", "#30210D", "#100B05"],
    claro: ["#FFFCF4", "#F1E0B9", "#F8F1E2"],
  },
  aurora: {
    escuro: ["#020908", "#0B3029", "#061411"],
    claro: ["#F6FFFB", "#CBEADF", "#E9F6F1"],
  },
  violeta: {
    escuro: ["#06040D", "#21163D", "#0B0717"],
    claro: ["#FCFAFF", "#DED5F4", "#F0ECFA"],
  },
  noite: {
    escuro: ["#0B121C", "#0B121C", "#0B121C"],
    claro: ["#E9EEF5", "#E9EEF5", "#E9EEF5"],
  },
  preto: {
    escuro: ["#000000", "#08090B", "#000000"],
    claro: ["#FFFFFF", "#F3F4F6", "#FFFFFF"],
  },
};

/**
 * Lightweight, offline wallpaper made from native gradients and a few static vector shapes.
 * Keep this component free of images, blur effects and animation for low-memory head units.
 */
export const ProceduralWallpaper = memo(function ProceduralWallpaper({
  theme,
  mode,
}: {
  theme: ThemeId;
  mode: Mode;
}) {
  const light = mode === "claro";
  const accent = light ? "#294F78" : "#79B9F5";

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={BACKGROUNDS[theme][mode]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {theme === "onda" ? (
        <>
          <View style={{ position: "absolute", width: "118%", height: "66%", left: "-9%", top: "39%", borderRadius: 999, borderWidth: 2, borderColor: light ? "#4285C522" : "#42A5FF26", transform: [{ rotate: "-13deg" }] }} />
          <View style={{ position: "absolute", width: "108%", height: "53%", left: "-4%", top: "48%", borderRadius: 999, borderWidth: 1, borderColor: light ? "#4285C51C" : "#42A5FF20", transform: [{ rotate: "-13deg" }] }} />
          <View style={{ position: "absolute", width: "38%", height: "38%", right: "-10%", top: "-16%", borderRadius: 999, backgroundColor: light ? "#FFFFFF55" : "#1D68B51A" }} />
        </>
      ) : null}

      {theme === "lamina" ? (
        <>
          <View style={{ position: "absolute", width: "42%", height: "150%", left: "57%", top: "-25%", backgroundColor: light ? "#FFFFFF35" : "#8CB9E00D", transform: [{ rotate: "24deg" }] }} />
          <View style={{ position: "absolute", width: "2%", height: "150%", left: "72%", top: "-25%", backgroundColor: light ? "#FFFFFF70" : "#A7D1F51A", transform: [{ rotate: "24deg" }] }} />
          <View style={{ position: "absolute", width: "30%", height: "150%", left: "18%", top: "-25%", backgroundColor: light ? "#839DB51A" : "#8CB9E008", transform: [{ rotate: "24deg" }] }} />
        </>
      ) : null}

      {theme === "colmeia" ? (
        <>
          <View style={{ position: "absolute", width: "58%", aspectRatio: 1, right: "-14%", top: "-34%", borderRadius: 999, borderWidth: 1, borderColor: light ? "#6471801D" : "#D7E0EA12" }} />
          <View style={{ position: "absolute", width: "42%", aspectRatio: 1, right: "-6%", top: "-20%", borderRadius: 999, borderWidth: 1, borderColor: light ? "#64718018" : "#D7E0EA0E" }} />
          <View style={{ position: "absolute", width: "72%", height: "1px", left: "14%", bottom: "25%", backgroundColor: light ? "#65717F18" : "#D7E0EA0D" }} />
        </>
      ) : null}

      {theme === "seda" ? (
        <>
          <View style={{ position: "absolute", width: "140%", height: "48%", left: "-20%", top: "18%", borderTopWidth: 1, borderBottomWidth: 1, borderColor: light ? "#5B76931C" : "#B4D2F015", transform: [{ rotate: "-17deg" }] }} />
          <View style={{ position: "absolute", width: "140%", height: "34%", left: "-20%", top: "35%", borderTopWidth: 1, borderColor: light ? "#5B769318" : "#B4D2F010", transform: [{ rotate: "-17deg" }] }} />
        </>
      ) : null}

      {theme === "brasa" ? (
        <>
          <View style={{ position: "absolute", width: "52%", aspectRatio: 1, left: "-16%", bottom: "-38%", borderRadius: 999, borderWidth: 2, borderColor: light ? "#B94B3022" : "#FF704326" }} />
          <View style={{ position: "absolute", width: "35%", aspectRatio: 1, left: "-7%", bottom: "-24%", borderRadius: 999, borderWidth: 1, borderColor: light ? "#B94B301C" : "#FF70431D" }} />
          <View style={{ position: "absolute", width: "75%", height: "1px", right: "-12%", top: "30%", backgroundColor: light ? "#B94B301A" : "#FF704318", transform: [{ rotate: "-20deg" }] }} />
        </>
      ) : null}

      {theme === "ambar" ? (
        <>
          <View style={{ position: "absolute", width: "62%", aspectRatio: 1, right: "-18%", bottom: "-42%", borderRadius: 999, borderWidth: 2, borderColor: light ? "#9B6B1926" : "#F5BC5526" }} />
          <View style={{ position: "absolute", width: "44%", aspectRatio: 1, right: "-8%", bottom: "-29%", borderRadius: 999, borderWidth: 1, borderColor: light ? "#9B6B191D" : "#F5BC551C" }} />
          <View style={{ position: "absolute", width: "48%", height: "1px", left: "8%", top: "28%", backgroundColor: light ? "#9B6B191A" : "#F5BC5518" }} />
        </>
      ) : null}

      {theme === "aurora" ? (
        <>
          <View style={{ position: "absolute", width: "132%", height: "56%", left: "-16%", top: "24%", borderTopWidth: 2, borderColor: light ? "#2D9B7B26" : "#4CE0B026", borderRadius: 999, transform: [{ rotate: "-11deg" }] }} />
          <View style={{ position: "absolute", width: "116%", height: "48%", left: "-8%", top: "33%", borderTopWidth: 1, borderColor: light ? "#2D9B7B1E" : "#4CE0B01A", borderRadius: 999, transform: [{ rotate: "-11deg" }] }} />
          <View style={{ position: "absolute", width: "32%", aspectRatio: 1, right: "4%", top: "-24%", borderRadius: 999, backgroundColor: light ? "#FFFFFF55" : "#4CE0B00C" }} />
        </>
      ) : null}

      {theme === "violeta" ? (
        <>
          <View style={{ position: "absolute", width: "64%", aspectRatio: 1, left: "-22%", top: "-40%", borderRadius: 999, borderWidth: 2, borderColor: light ? "#7655B51F" : "#B99BFF20" }} />
          <View style={{ position: "absolute", width: "46%", aspectRatio: 1, left: "-12%", top: "-27%", borderRadius: 999, borderWidth: 1, borderColor: light ? "#7655B518" : "#B99BFF17" }} />
          <View style={{ position: "absolute", width: "135%", height: "1px", right: "-18%", bottom: "24%", backgroundColor: light ? "#7655B51A" : "#B99BFF12", transform: [{ rotate: "13deg" }] }} />
        </>
      ) : null}
    </View>
  );
});
