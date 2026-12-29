import { LinearGradient } from "expo-linear-gradient";
import { memo } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, Line, LinearGradient as SvgGradient, Path, Polygon, Rect, Stop } from "react-native-svg";

import type { Mode, ThemeId } from "@/lib/personalization";

type WallpaperColors = readonly [string, string, string];

const BACKGROUNDS: Record<ThemeId, Record<Mode, WallpaperColors>> = {
  onda: { escuro: ["#020711", "#071A35", "#020711"], claro: ["#F2F4F7", "#E6EDF5", "#EEF2F6"] },
  lamina: { escuro: ["#020407", "#0B1422", "#030609"], claro: ["#F3F5F7", "#E7ECF3", "#EEF1F4"] },
  colmeia: { escuro: ["#030405", "#11151B", "#030405"], claro: ["#F2F4F6", "#E7EBEF", "#EEF0F3"] },
  seda: { escuro: ["#02050B", "#12243A", "#03060D"], claro: ["#F2F4F7", "#E4EBF2", "#EDF1F5"] },
  brasa: { escuro: ["#030303", "#100807", "#020202"], claro: ["#F5F4F4", "#EFE8E7", "#F2F0EF"] },
  ambar: { escuro: ["#030302", "#171006", "#030302"], claro: ["#F5F5F4", "#F0ECE2", "#F3F1EE"] },
  aurora: { escuro: ["#010806", "#05231E", "#020907"], claro: ["#F1F6F6", "#E1EEEB", "#ECF2F2"] },
  violeta: { escuro: ["#03020A", "#10091D", "#03020A"], claro: ["#F4F4F7", "#EAE6F4", "#F0F0F6"] },
  noite: { escuro: ["#0B121C", "#0B121C", "#0B121C"], claro: ["#ECEFF3", "#ECEFF3", "#ECEFF3"] },
  preto: { escuro: ["#000000", "#08090B", "#000000"], claro: ["#F5F6F7", "#F0F2F4", "#F5F6F7"] },
  carbono: { escuro: ["#020405", "#101820", "#020405"], claro: ["#F2F4F6", "#E5EAEE", "#EEF1F4"] },
  titanio: { escuro: ["#03070C", "#142337", "#05090F"], claro: ["#F2F4F7", "#E4EAF0", "#EDF1F4"] },
  noturno: { escuro: ["#01050B", "#071B2A", "#01050A"], claro: ["#F1F4F7", "#E4ECF2", "#ECF1F4"] },
  pista: { escuro: ["#050505", "#17110D", "#030303"], claro: ["#F5F4F4", "#ECE9E7", "#F1F0EF"] },
};

const HEX_GRID = Array.from({ length: 7 }, (_, row) =>
  Array.from({ length: 6 }, (_, col) => {
    const x = 72 + col * 78 + (row % 2 ? 39 : 0);
    const y = 55 + row * 82;
    return `M ${x} ${y - 16} L ${x + 14} ${y - 8} L ${x + 14} ${y + 8} L ${x} ${y + 16} L ${x - 14} ${y + 8} L ${x - 14} ${y - 8} Z`;
  }).join(" ")
).join(" ");

const CARBON_LINES = Array.from({ length: 7 }, (_, i) => {
  const x = i * 34 - 120;
  return `M ${x} 0 L ${x + 420} 720 M ${x + 420} 0 L ${x} 720`;
}).join(" ");

const RAYS = Array.from({ length: 13 }, (_, i) => {
  const y = 50 + i * 48;
  const x = 1220 - i * 48;
  return { x1: 1245, y1: 0, x2: Math.max(250, x), y2: y };
});

// The artwork stays a faint trace behind the controls, so the screen reads calm and the lettering leads.
const styles = StyleSheet.create({ quiet: { opacity: 0.42 }, quietLight: { opacity: 0.34 } });

function rgba(hex: string, opacity: number): string {
  const channels = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return `rgba(${channels[0]}, ${channels[1]}, ${channels[2]}, ${opacity})`;
}

const ProceduralArtwork = memo(function ProceduralArtwork({ theme, light, accentColor }: { theme: ThemeId; light: boolean; accentColor: string }) {
  // One controlled accent keeps the composition coherent when the owner changes the wallpaper color.
  const blue = accentColor;
  const silver = accentColor;
  const red = accentColor;
  const gold = accentColor;
  const green = accentColor;
  const violet = accentColor;

  return (
    <Svg width="100%" height="100%" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" style={[StyleSheet.absoluteFill, light ? styles.quietLight : styles.quiet]}>
      <Defs>
        <SvgGradient id="blueWave" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={light ? "#FFFFFF" : "#0B2445"} stopOpacity="0.04" />
          <Stop offset="0.55" stopColor={blue} stopOpacity={light ? "0.22" : "0.48"} />
          <Stop offset="1" stopColor={light ? "#FFFFFF" : "#020711"} stopOpacity="0.02" />
        </SvgGradient>
        <SvgGradient id="blueEdge" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={blue} stopOpacity="0.18" />
          <Stop offset="0.55" stopColor={blue} stopOpacity="0.88" />
          <Stop offset="1" stopColor={blue} stopOpacity="0.62" />
        </SvgGradient>
        <SvgGradient id="redEdge" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor={red} stopOpacity="0.08" />
          <Stop offset="0.72" stopColor={red} stopOpacity="0.95" />
          <Stop offset="1" stopColor={accentColor} stopOpacity="0.72" />
        </SvgGradient>
        <SvgGradient id="goldRays" x1="1" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor={gold} stopOpacity="0.78" />
          <Stop offset="0.55" stopColor={gold} stopOpacity="0.32" />
          <Stop offset="1" stopColor={gold} stopOpacity="0" />
        </SvgGradient>
        <SvgGradient id="greenRibbon" x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor={green} stopOpacity="0.02" />
          <Stop offset="0.55" stopColor={green} stopOpacity={light ? "0.20" : "0.32"} />
          <Stop offset="1" stopColor={accentColor} stopOpacity="0.02" />
        </SvgGradient>
        <SvgGradient id="violetEdge" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={violet} stopOpacity="0.06" />
          <Stop offset="0.7" stopColor={violet} stopOpacity="0.95" />
          <Stop offset="1" stopColor={accentColor} stopOpacity="0.78" />
        </SvgGradient>
        <SvgGradient id="metal" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity="0.02" />
          <Stop offset="0.5" stopColor={silver} stopOpacity={light ? "0.26" : "0.22"} />
          <Stop offset="1" stopColor={accentColor} stopOpacity="0.015" />
        </SvgGradient>
      </Defs>

      {theme === "onda" ? (
        <>
          <Path d="M-70 520 C210 500 415 438 615 330 C825 216 1025 186 1360 72 L1360 230 C1090 322 890 366 685 470 C420 604 178 640 -70 650 Z" fill="url(#blueWave)" />
          <Path d="M-60 520 C220 500 420 438 620 330 C835 215 1040 184 1350 76" fill="none" stroke="url(#blueEdge)" strokeWidth="4" />
          <Path d="M-40 548 C240 526 430 470 645 360 C875 245 1080 208 1345 120" fill="none" stroke={blue} strokeOpacity="0.22" strokeWidth="22" />
          <Path d="M-50 650 C235 632 475 562 690 465 C930 356 1110 326 1340 266" fill="none" stroke={blue} strokeOpacity="0.15" strokeWidth="2" />
        </>
      ) : null}

      {theme === "lamina" ? (
        <>
          <Polygon points="-120,0 160,0 745,720 475,720" fill="url(#metal)" opacity="0.55" />
          <Polygon points="285,-40 360,-40 930,760 852,760" fill={light ? "#416B9A" : "#0A213B"} opacity="0.38" />
          <Path d="M320 -35 L885 755" stroke={blue} strokeWidth="3" strokeOpacity="0.85" />
          <Path d="M910 -45 L1285 485" stroke={silver} strokeWidth="2" strokeOpacity="0.38" />
          <Path d="M-20 350 L260 720 M1020 -30 L1280 330" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.12" />
        </>
      ) : null}

      {theme === "colmeia" ? (
        <>
          <Path d={HEX_GRID} fill="none" stroke={silver} strokeWidth="1.5" strokeOpacity={light ? "0.20" : "0.19"} />
          <Path d="M570 0 H820 Q862 0 882 38 H1280" fill="none" stroke={silver} strokeWidth="4" strokeOpacity="0.8" />
          <Path d="M1280 504 H1055 L930 630 H760 L672 720" fill="none" stroke={silver} strokeWidth="5" strokeOpacity="0.88" />
          <Path d="M0 0 H520" stroke="#FFFFFF" strokeWidth="1" strokeOpacity="0.08" />
        </>
      ) : null}

      {theme === "seda" ? (
        <>
          <Path d="M-100 100 C125 245 270 80 470 188 C710 318 780 416 1030 298 C1165 235 1250 160 1380 52 L1380 200 C1200 330 1080 410 935 448 C690 512 570 310 385 270 C180 220 90 420 -100 520 Z" fill="url(#blueWave)" opacity="0.62" />
          <Path d="M-100 100 C125 245 270 80 470 188 C710 318 780 416 1030 298 C1165 235 1250 160 1380 52" fill="none" stroke="url(#blueEdge)" strokeWidth="3" />
          <Path d="M-100 400 C140 260 320 330 500 450 C700 585 890 594 1090 480 C1210 410 1280 365 1380 320" fill="none" stroke={blue} strokeWidth="3" strokeOpacity="0.78" />
          <Path d="M-100 448 C160 312 332 390 506 500 C705 624 900 632 1102 526 C1230 460 1300 408 1380 378" fill="none" stroke={silver} strokeWidth="1" strokeOpacity="0.36" />
        </>
      ) : null}

      {theme === "brasa" ? (
        <>
          <Path d={CARBON_LINES} fill="none" stroke={silver} strokeWidth="1" strokeOpacity={light ? "0.025" : "0.06"} />
          <Path d="M80 662 C360 654 585 620 770 540 C980 450 1120 354 1320 204" fill="none" stroke={red} strokeWidth="16" strokeOpacity="0.11" />
          <Path d="M80 662 C360 654 585 620 770 540 C980 450 1120 354 1320 204" fill="none" stroke="url(#redEdge)" strokeWidth="3" />
          <Path d="M190 675 C470 658 660 613 850 526 C1030 445 1170 350 1340 230" fill="none" stroke={red} strokeWidth="1" strokeOpacity="0.45" />
        </>
      ) : null}

      {theme === "ambar" ? (
        <>
          <Circle cx="1250" cy="0" r="280" fill="url(#goldRays)" opacity="0.28" />
          {RAYS.map((ray, i) => <Line key={i} {...ray} stroke={gold} strokeWidth={i % 4 === 0 ? 1.5 : 1} strokeOpacity={i % 3 === 0 ? "0.26" : "0.13"} />)}
          <Path d="M1280 84 C1030 160 900 265 770 390" fill="none" stroke={gold} strokeWidth="2" strokeOpacity="0.38" />
        </>
      ) : null}

      {theme === "aurora" ? (
        <>
          <Path d="M-80 520 C180 560 350 640 575 624 C820 606 925 476 1055 326 C1140 228 1230 110 1370 -40 L1370 270 C1240 415 1150 518 1040 594 C860 718 655 742 430 685 C240 635 85 598 -80 605 Z" fill="url(#greenRibbon)" />
          <Path d="M-80 520 C180 560 350 640 575 624 C820 606 925 476 1055 326 C1140 228 1230 110 1370 -40" fill="none" stroke={green} strokeWidth="3" strokeOpacity="0.84" />
          <Path d="M-60 590 C205 620 365 694 592 674 C820 654 945 520 1080 390 C1185 285 1270 190 1370 100" fill="none" stroke={green} strokeWidth="2" strokeOpacity="0.38" />
          <Path d="M-80 430 C165 490 350 570 565 555 C785 540 900 410 1030 255" fill="none" stroke={accentColor} strokeWidth="1" strokeOpacity="0.24" />
        </>
      ) : null}

      {theme === "violeta" ? (
        <>
          <Polygon points="600,720 1000,500 1280,342 1280,720" fill={violet} opacity="0.07" />
          <Path d="M-30 438 L620 618 L980 492 L1310 250" fill="none" stroke="url(#violetEdge)" strokeWidth="4" />
          <Path d="M-30 488 L620 662 L1000 534 L1310 310" fill="none" stroke={violet} strokeWidth="1.5" strokeOpacity="0.42" />
          <Path d="M0 690 H1280" stroke={violet} strokeWidth="1" strokeOpacity="0.16" />
          <Path d="M985 500 L1280 340 L1280 530 L1110 620 Z" fill="url(#violetEdge)" opacity="0.12" />
        </>
      ) : null}

      {theme === "carbono" ? (
        <>
          <Path d={CARBON_LINES} fill="none" stroke={silver} strokeWidth="1.2" strokeOpacity={light ? "0.08" : "0.13"} />
          <Path d="M-100 600 L420 80 L535 80 L-100 720 Z" fill="url(#metal)" opacity="0.45" />
          <Path d="M-40 620 L520 60" stroke={silver} strokeWidth="2" strokeOpacity="0.48" />
          <Path d="M80 720 L760 40" stroke={blue} strokeWidth="1" strokeOpacity="0.3" />
        </>
      ) : null}

      {theme === "titanio" ? (
        <>
          <Path d="M-100 560 C180 430 345 430 560 480 C800 535 1010 400 1380 130 L1380 255 C1020 548 800 650 560 590 C315 530 150 540 -100 670 Z" fill="url(#metal)" />
          <Path d="M-100 560 C180 430 345 430 560 480 C800 535 1010 400 1380 130" fill="none" stroke={silver} strokeWidth="3" strokeOpacity="0.72" />
          <Path d="M-100 670 C170 540 335 535 560 590 C800 650 1020 548 1380 255" fill="none" stroke={blue} strokeWidth="1.5" strokeOpacity="0.42" />
          <Path d="M80 160 H1030" stroke={silver} strokeWidth="1" strokeOpacity="0.09" />
        </>
      ) : null}

      {theme === "noturno" ? (
        <>
          <Circle cx="1040" cy="220" r="210" fill={blue} opacity="0.045" />
          <Path d="M-60 475 C210 430 365 390 560 300 C760 208 965 185 1340 78" fill="none" stroke={blue} strokeWidth="2" strokeOpacity="0.66" />
          <Path d="M-60 520 C210 475 390 430 580 345 C790 250 1000 220 1340 120" fill="none" stroke={silver} strokeWidth="1" strokeOpacity="0.32" />
          <Path d="M-20 645 H1300" stroke={blue} strokeWidth="1" strokeOpacity="0.12" />
        </>
      ) : null}

      {theme === "pista" ? (
        <>
          <Path d="M-100 680 C160 585 320 540 500 560 C755 588 920 410 1060 250 C1160 135 1250 80 1370 52" fill="none" stroke={red} strokeWidth="24" strokeOpacity="0.07" />
          <Path d="M-100 680 C160 585 320 540 500 560 C755 588 920 410 1060 250 C1160 135 1250 80 1370 52" fill="none" stroke="url(#redEdge)" strokeWidth="3" />
          <Path d="M-40 720 L250 430 M0 720 L285 435" stroke={silver} strokeWidth="1" strokeOpacity="0.16" />
          <Path d="M1050 0 L1280 0 L1280 160" fill="none" stroke={gold} strokeWidth="2" strokeOpacity="0.42" />
        </>
      ) : null}

      {theme === "noite" ? (
        <>
          <Path d="M0 560 C290 510 495 440 720 300 C930 170 1110 115 1280 75" fill="none" stroke={blue} strokeWidth="1.5" strokeOpacity="0.28" />
          <Path d="M0 590 H1280" stroke={silver} strokeWidth="1" strokeOpacity="0.08" />
        </>
      ) : null}

      {theme === "preto" ? (
        <Rect x="0" y="0" width="1280" height="720" fill="#000000" opacity="0.01" />
      ) : null}
    </Svg>
  );
});

/**
 * Wallpapers are code-drawn gradients and static vector paths. No raster backgrounds,
 * network requests, image decoding, blur filters or animation are used.
 */
export const ProceduralWallpaper = memo(function ProceduralWallpaper({
  theme,
  mode,
  accentColor,
}: {
  theme: ThemeId;
  mode: Mode;
  accentColor: string;
}) {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <LinearGradient
        colors={BACKGROUNDS[theme][mode]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <LinearGradient
        colors={[rgba(accentColor, mode === "claro" ? 0.015 : 0.02), rgba(accentColor, mode === "claro" ? 0.05 : 0.08), rgba(accentColor, mode === "claro" ? 0.01 : 0.015)]}
        start={{ x: 0.05, y: 0.15 }}
        end={{ x: 0.95, y: 0.85 }}
        style={StyleSheet.absoluteFill}
      />
      <ProceduralArtwork theme={theme} light={mode === "claro"} accentColor={accentColor} />
    </View>
  );
});
