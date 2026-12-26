import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, Text, View } from "react-native";

import { applyEqualizer } from "@/lib/equalizer";
import { useThemeColors } from "@/lib/theme";

import { useScale } from "./scale";
import { Panel, Pill, RoundButton } from "./ui";

const KEY = "nexor/music-equalizer";
const FREQUENCIES = ["32", "64", "125", "250", "500", "1k", "2k", "4k", "8k", "16k"];
const PRESETS: { name: string; values: number[]; bass: number }[] = [
  { name: "Flat", values: [0,0,0,0,0,0,0,0,0,0], bass: 0 },
  { name: "Graves", values: [7,6,5,3,1,0,0,0,0,0], bass: 650 },
  { name: "Rock", values: [5,4,2,-1,-2,1,4,5,5,4], bass: 350 },
  { name: "Pop", values: [-1,2,4,5,2,-1,-1,1,2,2], bass: 220 },
  { name: "Jazz", values: [4,3,1,2,-2,-2,0,2,3,4], bass: 180 },
  { name: "Clássico", values: [5,4,3,1,-1,-1,0,2,3,4], bass: 100 },
  { name: "Vocal", values: [-3,-2,0,3,5,5,3,1,0,-1], bass: 0 },
  { name: "Eletrônica", values: [6,5,1,-2,-1,2,5,5,3,4], bass: 500 },
];
type Settings = { enabled: boolean; values: number[]; bass: number };
const DEFAULT: Settings = { enabled: false, values: Array(10).fill(0), bass: 0 };
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

function BandSlider({ frequency, value, enabled, onChange }: { frequency: string; value: number; enabled: boolean; onChange: (value: number) => void }) {
  const s = useScale();
  const colors = useThemeColors();
  const railHeight = Math.max(112, Math.min(190, s.px(174)));
  const changeFromY = (y: number) => onChange(Math.round(clamp(12 - (y / railHeight) * 24, -12, 12)));
  const thumbTop = ((12 - value) / 24) * railHeight;
  const center = railHeight / 2;
  return (
    <View className="flex-1 items-center" style={{ minWidth: 0, gap: s.px(5), opacity: enabled ? 1 : 0.45 }}>
      <Text className="font-semibold text-foreground" style={{ fontSize: s.type(15, 10), fontVariant: ["tabular-nums"] }}>{value > 0 ? "+" : ""}{value}</Text>
      <View
        onStartShouldSetResponder={() => enabled}
        onMoveShouldSetResponder={() => enabled}
        onResponderGrant={(event) => changeFromY(event.nativeEvent.locationY)}
        onResponderMove={(event) => changeFromY(event.nativeEvent.locationY)}
        className="items-center justify-center"
        style={{ height: railHeight, width: "100%", minWidth: 24 }}
        accessibilityRole="adjustable"
        accessibilityLabel={`${frequency} Hz`}
        accessibilityValue={{ min: -12, max: 12, now: value }}
      >
        <View className="absolute bg-secondary" style={{ width: s.px(5), height: "100%", borderRadius: s.px(3) }} />
        {[0, 0.25, 0.5, 0.75, 1].map((point) => (
          <View key={point} className="absolute bg-muted-foreground" style={{ width: point === 0.5 ? "72%" : "48%", height: 1, top: railHeight * point, opacity: 0.45 }} />
        ))}
        <View className="absolute bg-primary" style={{ width: s.px(5), height: Math.abs(value) / 12 * center, top: value >= 0 ? thumbTop : center, borderRadius: s.px(3) }} />
        <View className="absolute border-2 border-background" style={{ width: "82%", maxWidth: s.px(34), height: s.px(12), borderRadius: s.px(3), backgroundColor: colors.primary, top: clamp(thumbTop - s.px(6), 0, railHeight - s.px(12)), elevation: 3 }} />
      </View>
      <Text className="text-muted-foreground font-medium" style={{ fontSize: s.type(15, 10) }}>{frequency}</Text>
    </View>
  );
}

export function EqualizerPanel({ onBack }: { onBack: () => void }) {
  const s = useScale();
  const colors = useThemeColors();
  const [settings, setSettings] = useState<Settings>(DEFAULT);
  const [preset, setPreset] = useState("Flat");
  const [available, setAvailable] = useState(true);

  useEffect(() => {
    let alive = true;
    AsyncStorage.getItem(KEY).then((raw) => {
      if (!alive || !raw) return;
      try {
        const saved = JSON.parse(raw) as Settings;
        if (Array.isArray(saved.values) && saved.values.length === 10) {
          setSettings(saved);
          setAvailable(applyEqualizer(saved.enabled, saved.values, saved.bass));
        }
      } catch { /* Invalid preferences start flat. */ }
    }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const update = (next: Settings) => {
    setSettings(next);
    setAvailable(applyEqualizer(next.enabled, next.values, next.bass));
    void AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
  };
  const choosePreset = (item: typeof PRESETS[number]) => {
    setPreset(item.name);
    update({ ...settings, values: item.values, bass: item.bass });
  };
  const setBand = (index: number, value: number) => {
    setPreset("Personalizado");
    const values = [...settings.values];
    values[index] = clamp(value, -12, 12);
    update({ ...settings, values });
  };
  const adjustBass = (delta: number) => update({ ...settings, bass: clamp(settings.bass + delta, 0, 1000) });

  return (
    <Panel title="Equalizador" onBack={onBack} actions={<RoundButton icon="arrow.counterclockwise" label="Restaurar Flat" onPress={() => choosePreset(PRESETS[0])} />}>
      <View className="flex-1" style={{ gap: s.px(10), minHeight: 0 }}>
        <View className="flex-row items-center justify-between">
          <View style={{ gap: 2 }}>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(26, 14) }}>Equalizador gráfico de 10 bandas</Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(17, 10) }}>Arraste cada controle para ajustar de -12 a +12 dB</Text>
          </View>
          <Pressable onPress={() => update({ ...settings, enabled: !settings.enabled })} className="flex-row items-center justify-center bg-secondary" style={{ borderRadius: s.px(20), paddingHorizontal: s.px(20), minHeight: s.tap(52), gap: s.px(9) }}>
            <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: settings.enabled ? colors.primary : colors.muted }} />
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(19, 11) }}>{settings.enabled ? "Ligado" : "Desligado"}</Text>
          </Pressable>
        </View>
        <View className="flex-row items-center justify-center" style={{ gap: s.px(10) }}>
          {PRESETS.map((item) => <Pill key={item.name} label={item.name} selected={preset === item.name} onPress={() => choosePreset(item)} />)}
        </View>
        <View className="flex-1 flex-row items-stretch bg-card border-hairline border-border" style={{ borderRadius: s.px(18), paddingHorizontal: s.px(12), paddingVertical: s.px(8), gap: s.px(5), minHeight: 0 }}>
          {FREQUENCIES.map((frequency, index) => <BandSlider key={frequency} frequency={frequency} value={settings.values[index] ?? 0} enabled={settings.enabled} onChange={(value) => setBand(index, value)} />)}
        </View>
        <View className="flex-row items-center bg-card border-hairline border-border" style={{ borderRadius: s.px(16), paddingHorizontal: s.px(16), paddingVertical: s.px(8), gap: s.px(12), opacity: settings.enabled ? 1 : 0.5 }}>
          <View className="flex-1">
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(20, 12) }}>Reforço de graves</Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(15, 10) }}>Bass Boost · {Math.round(settings.bass / 10)}%</Text>
          </View>
          <RoundButton size={44} icon="minus" label="Diminuir graves" disabled={!settings.enabled} onPress={() => adjustBass(-50)} />
          <View style={{ width: s.px(180), height: s.px(8), borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" }}>
            <View style={{ width: `${settings.bass / 10}%`, height: "100%", backgroundColor: colors.primary }} />
          </View>
          <RoundButton size={44} icon="plus" label="Aumentar graves" disabled={!settings.enabled} onPress={() => adjustBass(50)} />
        </View>
        {!available ? <Text className="text-muted-foreground" style={{ fontSize: s.type(15, 10) }}>O equalizador nativo não está disponível nesta versão ou dispositivo. É necessário gerar uma nova versão Android com o módulo nativo.</Text> : null}
      </View>
    </Panel>
  );
}
