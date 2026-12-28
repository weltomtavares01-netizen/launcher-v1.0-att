import { memo, useState } from "react";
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

type Section = "layout" | "theme" | "colors";
type ColorSection = "buttons" | "wallpaper";

type Props = {
  value: Personalization;
  onChange: (next: Personalization) => void;
  onClose: () => void;
};

export const HomeQuickCustomize = memo(function HomeQuickCustomize({ value, onChange, onClose }: Props) {
  const s = useScale();
  const colors = useThemeColors();
  const [section, setSection] = useState<Section>("layout");
  const [colorSection, setColorSection] = useState<ColorSection>("buttons");

  const tab = (id: Section, label: string, icon: "rectangle.grid.2x2" | "circle.lefthalf.filled" | "paintpalette") => {
    const selected = section === id;
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => setSection(id)}
        style={{
          minWidth: s.px(112),
          minHeight: s.tap(38),
          paddingHorizontal: s.px(13),
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: s.px(6),
          borderRadius: s.px(10),
          backgroundColor: selected ? colors.card : "transparent",
          borderWidth: selected ? 1 : 0,
          borderColor: selected ? colors.border : "transparent",
        }}
      >
        <Icon name={icon} size={s.px(15)} color={selected ? colors.primary : colors.mutedForeground} />
        <Text style={{ color: selected ? colors.foreground : colors.mutedForeground, fontSize: s.type(12, 9), fontWeight: selected ? "700" : "500" }}>{label}</Text>
      </Pressable>
    );
  };

  const option = (key: string, name: string, swatch: string, selected: boolean, accessibilityLabel: string, onPress: () => void, note?: string) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        width: s.px(132),
        minHeight: s.tap(54),
        flexDirection: "row",
        alignItems: "center",
        gap: s.px(8),
        paddingHorizontal: s.px(10),
        borderRadius: s.px(11),
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.secondary : colors.card,
      }}
    >
      <View style={{ width: s.px(21), height: s.px(21), borderRadius: s.px(11), backgroundColor: swatch, borderWidth: 1, borderColor: colors.border }} />
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text numberOfLines={1} style={{ color: colors.foreground, fontSize: s.type(11, 8), fontWeight: selected ? "700" : "500" }}>{name}</Text>
        {note ? <Text numberOfLines={1} style={{ color: colors.mutedForeground, fontSize: s.type(9, 7), marginTop: 2 }}>{note}</Text> : null}
      </View>
      {selected ? <Icon name="checkmark.circle.fill" size={s.px(14)} color={colors.primary} /> : null}
    </Pressable>
  );

  return (
    <View
      style={{
        position: "absolute",
        left: s.side,
        right: s.side,
        bottom: s.bottom + s.px(10),
        minHeight: s.px(132),
        borderRadius: s.px(16),
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        paddingHorizontal: s.px(12),
        paddingTop: s.px(9),
        paddingBottom: s.px(8),
        zIndex: 30,
        elevation: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8) }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: s.px(4), flex: 1 }}>
          {tab("layout", "LAYOUT", "rectangle.grid.2x2")}
          {tab("theme", "TEMA", "circle.lefthalf.filled")}
          {tab("colors", "CORES", "paintpalette")}
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Fechar personalização rápida"
          onPress={onClose}
          style={{ width: s.tap(36), height: s.tap(36), borderRadius: s.px(10), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary }}
        >
          <Icon name="xmark" android="close" size={s.px(17)} color={colors.foreground} />
        </Pressable>
      </View>

      {section === "colors" ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: s.px(5), marginTop: s.px(7) }}>
          {(["buttons", "wallpaper"] as const).map((id) => {
            const selected = colorSection === id;
            return (
              <Pressable key={id} accessibilityRole="button" accessibilityState={{ selected }} onPress={() => setColorSection(id)}
                style={{ paddingHorizontal: s.px(11), minHeight: s.tap(28), justifyContent: "center", borderRadius: s.px(8), backgroundColor: selected ? colors.secondary : "transparent", borderWidth: selected ? 1 : 0, borderColor: colors.border }}>
                <Text style={{ color: selected ? colors.foreground : colors.mutedForeground, fontSize: s.type(10, 8), fontWeight: selected ? "700" : "500" }}>{id === "buttons" ? "Botões" : "Papel de parede"}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ alignItems: "center", gap: s.px(8), paddingTop: s.px(8), paddingBottom: s.px(2), paddingRight: s.px(4) }}
      >
        {section === "layout" ? LAYOUTS.map((item) => option(
          item.id, item.name, value.theme === "aurora" ? colorsOf(THEMES.find((theme) => theme.id === value.theme) ?? THEMES[0]!, value.mode).primary : colors.primary,
          value.layout === item.id, `Usar layout ${item.name}`,
          () => onChange({ ...value, layout: item.id }), item.note,
        )) : null}

        {section === "theme" ? THEMES.map((item) => option(
          item.id, item.name, colorsOf(item, value.mode).primary,
          value.theme === item.id, `Usar tema ${item.name}`,
          () => onChange({ ...value, theme: item.id, photoOn: false }),
        )) : null}

        {section === "colors" && colorSection === "buttons" ? BUTTON_COLORS.map((item) => option(
          item.id, item.name, item.color ?? colors.primary,
          value.buttonColor === item.id, `Cor dos botões: ${item.name}`,
          () => onChange({ ...value, buttonColor: item.id }),
        )) : null}

        {section === "colors" && colorSection === "wallpaper" ? WALLPAPER_COLORS.map((item) => option(
          item.id, item.name, wallpaperColorOf(value.theme, item.id),
          value.wallpaperColor === item.id, `Cor do papel de parede: ${item.name}`,
          () => onChange({ ...value, wallpaperColor: item.id }),
        )) : null}
      </ScrollView>
      <Text style={{ color: colors.mutedForeground, fontSize: s.type(9, 7), marginTop: s.px(3) }}>Toque em uma opção ou deslize para os lados • Salvo automaticamente</Text>
    </View>
  );
});
