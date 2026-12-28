import { memo } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";

import {
  BUTTON_COLORS,
  LAYOUTS,
  THEMES,
  WALLPAPER_COLORS,
  type Personalization,
  colorsOf,
  wallpaperColorOf,
} from "@/lib/personalization";
import { useThemeColors } from "@/lib/theme";

import { useScale } from "./scale";
import { Icon } from "./ui";

type Props = {
  value: Personalization;
  onChange: (next: Personalization) => void;
  onClose: () => void;
};

export const HomeQuickCustomize = memo(function HomeQuickCustomize({ value, onChange, onClose }: Props) {
  const s = useScale();
  const colors = useThemeColors();

  const sectionTitle = (label: string, detail?: string) => (
    <View style={{ flexDirection: "row", alignItems: "baseline", justifyContent: "space-between", marginTop: s.px(13), marginBottom: s.px(7) }}>
      <Text style={{ color: colors.foreground, fontSize: s.type(14, 10), fontWeight: "700", letterSpacing: 0.5 }}>{label}</Text>
      {detail ? <Text style={{ color: colors.mutedForeground, fontSize: s.type(10, 8) }}>{detail}</Text> : null}
    </View>
  );

  return (
    <View
      style={{
        position: "absolute",
        top: s.top + s.px(46),
        right: s.side,
        bottom: s.bottom + s.px(10),
        width: Math.min(s.px(420), 460),
        maxWidth: "46%",
        borderRadius: s.px(16),
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        padding: s.px(12),
        zIndex: 30,
        elevation: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8), paddingBottom: s.px(8), borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: colors.foreground, fontSize: s.type(17, 12), fontWeight: "700" }}>Personalizar HOME</Text>
          <Text style={{ color: colors.mutedForeground, fontSize: s.type(10, 8), marginTop: 2 }}>As mudanças aparecem imediatamente</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar personalização rápida"
          onPress={onClose}
          style={{ width: s.tap(38), height: s.tap(38), borderRadius: s.px(10), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary }}
        >
          <Icon name="xmark" android="close" size={s.px(17)} color={colors.foreground} />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: s.px(12) }}>
        {sectionTitle("LAYOUT", LAYOUTS.find((item) => item.id === value.layout)?.name)}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6) }}>
          {LAYOUTS.map((item) => {
            const selected = value.layout === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Usar layout ${item.name}`}
                accessibilityState={{ selected }}
                onPress={() => onChange({ ...value, layout: item.id })}
                style={{
                  width: "48%",
                  minHeight: s.tap(38),
                  justifyContent: "center",
                  borderRadius: s.px(9),
                  paddingHorizontal: s.px(8),
                  paddingVertical: s.px(5),
                  backgroundColor: selected ? colors.primary : colors.secondary,
                  borderWidth: 1,
                  borderColor: selected ? colors.primary : colors.border,
                }}
              >
                <Text numberOfLines={1} style={{ color: selected ? colors.primaryForeground : colors.foreground, fontSize: s.type(11, 8), fontWeight: selected ? "700" : "500" }}>{item.name}</Text>
                <Text numberOfLines={1} style={{ color: selected ? colors.primaryForeground : colors.mutedForeground, opacity: selected ? 0.82 : 1, fontSize: s.type(9, 7), marginTop: 1 }}>{item.note}</Text>
              </Pressable>
            );
          })}
        </View>

        {sectionTitle("TEMA", THEMES.find((item) => item.id === value.theme)?.name)}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6) }}>
          {THEMES.map((item) => {
            const selected = value.theme === item.id;
            const swatch = colorsOf(item, value.mode).primary;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Usar tema ${item.name}`}
                accessibilityState={{ selected }}
                onPress={() => onChange({ ...value, theme: item.id, photoOn: false })}
                style={{
                  width: "31.5%",
                  minHeight: s.tap(34),
                  flexDirection: "row",
                  alignItems: "center",
                  gap: s.px(5),
                  borderRadius: s.px(8),
                  paddingHorizontal: s.px(6),
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.secondary : "transparent",
                }}
              >
                <View style={{ width: s.px(14), height: s.px(14), borderRadius: s.px(7), backgroundColor: swatch }} />
                <Text numberOfLines={1} style={{ flex: 1, color: colors.foreground, fontSize: s.type(10, 7), fontWeight: selected ? "700" : "500" }}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>

        {sectionTitle("COR DOS BOTÕES", BUTTON_COLORS.find((item) => item.id === value.buttonColor)?.name)}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6) }}>
          {BUTTON_COLORS.map((item) => {
            const selected = value.buttonColor === item.id;
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Cor dos botões: ${item.name}`}
                accessibilityState={{ selected }}
                onPress={() => onChange({ ...value, buttonColor: item.id })}
                style={{
                  width: "31.5%",
                  minHeight: s.tap(31),
                  flexDirection: "row",
                  alignItems: "center",
                  gap: s.px(5),
                  paddingHorizontal: s.px(6),
                  borderRadius: s.px(8),
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? colors.primary : colors.border,
                }}
              >
                <View style={{ width: s.px(13), height: s.px(13), borderRadius: s.px(7), backgroundColor: item.color ?? colors.primary, borderWidth: 1, borderColor: colors.border }} />
                <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: s.type(10, 7), fontWeight: selected ? "700" : "400" }}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>

        {sectionTitle("COR DO WALLPAPER", WALLPAPER_COLORS.find((item) => item.id === value.wallpaperColor)?.name)}
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6) }}>
          {WALLPAPER_COLORS.map((item) => {
            const selected = value.wallpaperColor === item.id;
            const swatch = wallpaperColorOf(value.theme, item.id);
            return (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                accessibilityLabel={`Cor do wallpaper: ${item.name}`}
                accessibilityState={{ selected }}
                onPress={() => onChange({ ...value, wallpaperColor: item.id })}
                style={{
                  width: "31.5%",
                  minHeight: s.tap(31),
                  flexDirection: "row",
                  alignItems: "center",
                  gap: s.px(5),
                  paddingHorizontal: s.px(6),
                  borderRadius: s.px(8),
                  borderWidth: selected ? 2 : 1,
                  borderColor: selected ? colors.primary : colors.border,
                }}
              >
                <View style={{ width: s.px(13), height: s.px(13), borderRadius: s.px(7), backgroundColor: swatch, borderWidth: 1, borderColor: colors.border }} />
                <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: s.type(10, 7), fontWeight: selected ? "700" : "400" }}>{item.name}</Text>
              </Pressable>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
});
