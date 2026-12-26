import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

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
      } catch { /* Invalid old preferences start flat. */ }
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
  const adjustBand = (index: number, delta: number) => {
    setPreset("Personalizado");
    const values = [...settings.values];
    values[index] = Math.max(-12, Math.min(12, values[index] + delta));
    update({ ...settings, values });
  };
  const adjustBass = (delta: number) => update({ ...settings, bass: Math.max(0, Math.min(1000, settings.bass + delta)) });

  return (
    <Panel title="Equalizador" onBack={onBack} actions={<RoundButton icon="arrow.counterclockwise" label="Restaurar Flat" onPress={() => choosePreset(PRESETS[0])} />}>
      <View className="flex-1" style={{ gap: s.px(14) }}>
        <View className="flex-row items-center justify-between">
          <View style={{ gap: s.px(3) }}>
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(30, 16) }}>Equalizador de áudio</Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(20, 12) }}>Ajuste o som da sua música</Text>
          </View>
          <Pressable onPress={() => update({ ...settings, enabled: !settings.enabled })} className="flex-row items-center justify-center bg-secondary" style={{ borderRadius: s.px(24), paddingHorizontal: s.px(28), minHeight: s.tap(64), gap: s.px(12) }}>
            <View style={{ width: s.px(14), height: s.px(14), borderRadius: s.px(7), backgroundColor: settings.enabled ? colors.primary : colors.muted }} />
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(22, 13) }}>{settings.enabled ? "Ativado" : "Desativado"}</Text>
          </Pressable>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: s.px(10), alignItems: "center" }}>
          {PRESETS.map((item) => <Pill key={item.name} label={item.name} selected={preset === item.name} onPress={() => choosePreset(item)} />)}
        </ScrollView>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ flex: 1, minHeight: 0, opacity: settings.enabled ? 1 : 0.48 }}
          contentContainerStyle={{ flexGrow: 1, alignItems: "stretch" }}
        >
          <View className="flex-row items-end bg-card border-hairline border-border" style={{ borderRadius: s.px(24), paddingHorizontal: s.px(12), paddingVertical: s.px(12), gap: s.px(8) }}>
            {FREQUENCIES.map((frequency, index) => (
              <View key={frequency} className="items-center justify-end" style={{ width: Math.max(92, s.px(96)), gap: s.px(5) }}>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(17, 11) }}>{settings.values[index] > 0 ? "+" : ""}{settings.values[index]} dB</Text>
                <View className="items-center justify-center" style={{ height: Math.max(100, Math.min(150, s.px(170))), width: "100%" }}>
                  <View className="absolute bg-secondary" style={{ width: s.px(7), height: "100%", borderRadius: s.px(4) }} />
                  <View className="absolute bg-primary" style={{ width: s.px(7), height: Math.max(s.px(5), Math.abs(settings.values[index]) / 12 * s.px(65)), bottom: settings.values[index] >= 0 ? "50%" : undefined, top: settings.values[index] < 0 ? "50%" : undefined, borderRadius: s.px(4) }} />
                  <View className="absolute" style={{ width: s.px(20), height: s.px(20), borderRadius: s.px(10), backgroundColor: colors.primary, top: `${((12 - settings.values[index]) / 24) * 100}%` }} />
                </View>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(16, 10) }}>{frequency}</Text>
                <View className="flex-row items-center" style={{ gap: 3 }}>
                  <Pressable accessibilityLabel={`Diminuir ${frequency}`} onPress={() => adjustBand(index, -1)} disabled={!settings.enabled} className="items-center justify-center bg-secondary" style={{ width: 44, height: 44, borderRadius: s.px(10) }}><Text className="text-foreground font-semibold">−</Text></Pressable>
                  <Pressable accessibilityLabel={`Aumentar ${frequency}`} onPress={() => adjustBand(index, 1)} disabled={!settings.enabled} className="items-center justify-center bg-secondary" style={{ width: 44, height: 44, borderRadius: s.px(10) }}><Text className="text-foreground font-semibold">+</Text></Pressable>
                </View>
              </View>
            ))}
          </View>
        </ScrollView>

        <View className="flex-row items-center bg-card border-hairline border-border" style={{ borderRadius: s.px(20), paddingHorizontal: s.px(20), paddingVertical: s.px(10), gap: s.px(18), opacity: settings.enabled ? 1 : 0.48 }}>
          <View className="flex-1">
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(24, 14) }}>Reforço de graves</Text>
            <Text className="text-muted-foreground" style={{ fontSize: s.type(18, 11) }}>Bass Boost · {Math.round(settings.bass / 10)}%</Text>
          </View>
          <RoundButton size={48} icon="minus" label="Diminuir graves" disabled={!settings.enabled} onPress={() => adjustBass(-50)} />
          <View style={{ width: s.px(190), height: s.px(8), borderRadius: s.px(4), backgroundColor: colors.border, overflow: "hidden" }}>
            <View style={{ width: `${settings.bass / 10}%`, height: "100%", backgroundColor: colors.primary }} />
          </View>
          <RoundButton size={48} icon="plus" label="Aumentar graves" disabled={!settings.enabled} onPress={() => adjustBass(50)} />
        </View>
        {!available ? <Text className="text-muted-foreground" style={{ fontSize: s.type(17, 11) }}>O efeito de áudio nativo não está disponível nesta versão/dispositivo. Gere uma nova versão Android para habilitá-lo.</Text> : null}
      </View>
    </Panel>
  );
}
