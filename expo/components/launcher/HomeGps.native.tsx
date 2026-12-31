import { Camera, LocationManager, Map, UserLocation } from "@maplibre/maplibre-react-native";
import { memo, useEffect, useRef } from "react";
import { Pressable, View } from "react-native";
import { trackTitle } from "@/lib/media-files";
import { useThemeColors } from "@/lib/theme";
import type { HomeProps } from "./home";
import { BrandMark } from "./BrandMark";
import { Progress } from "./Progress";
import { ShortcutGrid } from "./Shortcuts";
import { useScale } from "./scale";
import { HomeCustomizeButton, Icon, ModeButton } from "./ui";
import { Text } from "./LauncherText";
import { tick } from "@/lib/haptics";

const MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

/** Android automotive home with a real MapLibre map and optional GPS tracking. */
export const HomeGps = memo(function HomeGps({
  hidden, width, time, date, brand, vehicle, music, slots, apps, light,
  onToggleMode, onCustomize, offerDefault, onSetDefault, onPlay, onPlayer,
  onOpenSlot, onHoldSlot, gpsEnabled, onToggleGps,
}: HomeProps) {
  const s = useScale();
  const colors = useThemeColors();
  const camera = useRef<any>(null);
  useEffect(() => {
    if (!gpsEnabled) return;
    void LocationManager.start();
    return () => { void LocationManager.stop(); };
  }, [gpsEnabled]);
  const mapWidth = width * 0.68;
  const sideWidth = width - mapWidth;
  const song = music.track ? trackTitle(music.track) : "Nenhuma música selecionada";

  return (
    <View style={{ flex: 1, flexDirection: "row", backgroundColor: "#080b0f", display: hidden ? "none" : "flex" }}>
      <View style={{ width: mapWidth, height: "100%", overflow: "hidden", backgroundColor: "#111820" }}>
        <Map mapStyle={MAP_STYLE} style={{ flex: 1 }}>
          <Camera ref={camera} zoom={14} trackUserLocation={gpsEnabled ? "course" : undefined} />
          {gpsEnabled ? <UserLocation /> : null}
        </Map>
        <View pointerEvents="none" style={{ position: "absolute", top: s.px(14), left: s.px(16), right: s.px(16), flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <View style={{ backgroundColor: "rgba(5,8,12,0.88)", borderRadius: s.px(12), paddingHorizontal: s.px(16), paddingVertical: s.px(10) }}>
            <Text style={{ color: "#ffffff", fontSize: s.type(16, 10), fontWeight: "700", letterSpacing: 1.4 }}>NEXOR DRIVE GPS</Text>
            <Text style={{ color: "#b9c4d0", fontSize: s.type(10, 8), marginTop: 2 }}>{gpsEnabled ? "LOCALIZAÇÃO ATIVA" : "MAPA • GPS DESATIVADO"}</Text>
          </View>
          <View style={{ backgroundColor: "rgba(5,8,12,0.88)", borderRadius: s.px(12), paddingHorizontal: s.px(14), paddingVertical: s.px(9) }}>
            <Text style={{ color: "#ffffff", fontSize: s.type(23, 13), fontVariant: ["tabular-nums"] }}>{time}</Text>
            <Text style={{ color: "#b9c4d0", fontSize: s.type(9, 7) }}>{date}</Text>
          </View>
        </View>
        <View style={{ position: "absolute", right: s.px(14), bottom: s.px(36), gap: s.px(9) }}>
          <Pressable accessibilityRole="button" accessibilityLabel="Centralizar no veículo" onPress={() => { tick(); camera.current?.setStop?.({ trackUserLocation: gpsEnabled ? "course" : undefined, zoom: 15, duration: 250 }); }} style={{ width: s.tap(54), height: s.tap(54), borderRadius: s.px(14), backgroundColor: "#111820", borderWidth: 1, borderColor: "#45515e", alignItems: "center", justifyContent: "center" }}>
            <Icon name="location.fill" size={s.px(24)} color="#ffffff" />
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={gpsEnabled ? "Desativar GPS" : "Ativar GPS"} onPress={() => { tick(); onToggleGps(); }} style={{ width: s.tap(54), height: s.tap(54), borderRadius: s.px(14), backgroundColor: gpsEnabled ? "#176b48" : "#111820", borderWidth: 1, borderColor: "#45515e", alignItems: "center", justifyContent: "center" }}>
            <Icon name="location.north.fill" size={s.px(24)} color="#ffffff" />
          </Pressable>
        </View>
        <View pointerEvents="none" style={{ position: "absolute", left: s.px(12), bottom: s.px(10), backgroundColor: "rgba(5,8,12,0.82)", borderRadius: s.px(6), paddingHorizontal: s.px(7), paddingVertical: s.px(4) }}>
          <Text style={{ color: "#ffffff", fontSize: s.type(9, 7) }}>© OpenStreetMap contributors · © OpenMapTiles · OpenFreeMap</Text>
        </View>
        {!gpsEnabled ? (
          <View pointerEvents="none" style={{ position: "absolute", left: s.px(14), bottom: s.px(42), backgroundColor: "rgba(5,8,12,0.86)", borderRadius: s.px(8), paddingHorizontal: s.px(9), paddingVertical: s.px(6) }}>
            <Text style={{ color: "#ffffff", fontSize: s.type(10, 8) }}>Ative o GPS para acompanhar sua posição</Text>
          </View>
        ) : null}
      </View>

      <View style={{ width: sideWidth, padding: s.px(14), justifyContent: "space-between", backgroundColor: "#0b1016", borderLeftWidth: 1, borderLeftColor: "#26313d" }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8) }}>
          <BrandMark brand={brand} vehicle={vehicle} />
          <View style={{ flexDirection: "row", gap: s.px(7) }}>
            <HomeCustomizeButton onPress={onCustomize} size={46} />
            <ModeButton light={light} onPress={onToggleMode} size={46} />
          </View>
        </View>

        <View style={{ backgroundColor: "#151d26", borderRadius: s.px(14), padding: s.px(12), gap: s.px(8), borderWidth: 1, borderColor: "#2b3744" }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
            <Text numberOfLines={1} style={{ color: "#aebbc8", fontSize: s.type(10, 8), letterSpacing: 1 }}>TOCANDO AGORA</Text>
            <Icon name="music.note" size={s.px(16)} color="#aebbc8" />
          </View>
          <Text numberOfLines={1} style={{ color: "#ffffff", fontSize: s.type(16, 10), fontWeight: "600" }}>{song}</Text>
          <Progress />
          <View style={{ flexDirection: "row", justifyContent: "center", gap: s.px(16) }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Abrir player de música" onPress={onPlayer} style={{ minWidth: s.tap(54), height: s.tap(42), alignItems: "center", justifyContent: "center", borderRadius: s.px(10), backgroundColor: "#263442" }}>
              <Icon name="music.note.list" size={s.px(20)} color="#ffffff" />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel={music.state === "playing" ? "Pausar música" : "Reproduzir música"} onPress={onPlay} style={{ minWidth: s.tap(54), height: s.tap(42), alignItems: "center", justifyContent: "center", borderRadius: s.px(10), backgroundColor: "#1c7653" }}>
              <Icon name={music.state === "playing" ? "pause.fill" : "play.fill"} size={s.px(20)} color="#ffffff" />
            </Pressable>
          </View>
        </View>

        <View style={{ flex: 1, minHeight: 0, paddingTop: s.px(8) }}>
          <ShortcutGrid slots={slots} apps={apps} onOpen={onOpenSlot} onHold={onHoldSlot} box={s.px(46)} gap={s.px(5)} labelSize={s.type(11, 8)} />
        </View>

        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          {offerDefault ? <Pressable onPress={onSetDefault} accessibilityRole="button"><Text style={{ color: colors.primary, fontSize: s.type(10, 8) }}>Definir como tela inicial</Text></Pressable> : <Text style={{ color: "#82909e", fontSize: s.type(9, 7) }}>NEXOR LAUNCHER</Text>}
          <Text style={{ color: "#82909e", fontSize: s.type(9, 7) }}>GPS OFFLINE</Text>
        </View>
      </View>
    </View>
  );
});
