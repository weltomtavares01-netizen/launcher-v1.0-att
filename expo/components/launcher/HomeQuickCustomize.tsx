import { memo, useState } from "react";
import { Pressable, Text, View } from "react-native";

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
  width: number;
};

export const HomeQuickCustomize = memo(function HomeQuickCustomize({ value, onChange, onClose, width }: Props) {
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
          flex: 1,
          minHeight: s.tap(36),
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: s.px(5),
          borderRadius: s.px(9),
          backgroundColor: selected ? colors.card : "transparent",
          borderWidth: selected ? 1 : 0,
          borderColor: selected ? colors.border : "transparent",
        }}
      >
        <Icon name={icon} size={s.px(14)} color={selected ? colors.primary : colors.mutedForeground} />
        <Text numberOfLines={1} style={{ color: selected ? colors.foreground : colors.mutedForeground, fontSize: s.type(11, 8), fontWeight: selected ? "700" : "500" }}>{label}</Text>
      </Pressable>
    );
  };

  const title = section === "layout"
    ? "Escolha o layout"
    : section === "theme"
      ? "Escolha o tema"
      : "Personalize as cores";

  const colorOption = (
    key: string,
    name: string,
    swatch: string,
    selected: boolean,
    accessibilityLabel: string,
    onPress: () => void,
  ) => (
    <Pressable
      key={key}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        width: "31.5%",
        minHeight: s.tap(36),
        flexDirection: "row",
        alignItems: "center",
        gap: s.px(6),
        paddingHorizontal: s.px(7),
        borderRadius: s.px(9),
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.secondary : "transparent",
      }}
    >
      <View style={{ width: s.px(15), height: s.px(15), borderRadius: s.px(8), backgroundColor: swatch, borderWidth: 1, borderColor: colors.border }} />
      <Text numberOfLines={1} style={{ flex: 1, color: colors.foreground, fontSize: s.type(10, 8), fontWeight: selected ? "700" : "500" }}>{name}</Text>
    </Pressable>
  );

  return (
    <View
      style={{
        position: "absolute",
        top: s.top + s.px(36),
        right: s.side,
        bottom: s.bottom + s.px(16),
        width,
        borderRadius: s.px(16),
        backgroundColor: colors.card,
        borderColor: colors.border,
        borderWidth: 1,
        padding: s.px(11),
        zIndex: 30,
        elevation: 16,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8), paddingBottom: s.px(8), borderBottomWidth: 1, borderBottomColor: colors.border }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={{ color: colors.foreground, fontSize: s.type(16, 11), fontWeight: "700" }}>Personalizar HOME</Text>
          <Text style={{ color: colors.mutedForeground, fontSize: s.type(10, 8), marginTop: 2 }}>Veja as mudanças na tela ao lado</Text>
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

      <View style={{ flexDirection: "row", gap: s.px(4), marginTop: s.px(9), padding: s.px(3), borderRadius: s.px(11), backgroundColor: colors.secondary }}>
        {tab("layout", "Layout", "rectangle.grid.2x2")}
        {tab("theme", "Tema", "circle.lefthalf.filled")}
        {tab("colors", "Cores", "paintpalette")}
      </View>

      <View style={{ flex: 1, minHeight: 0, paddingTop: s.px(10) }}>
        <Text style={{ color: colors.mutedForeground, fontSize: s.type(11, 8), fontWeight: "600", letterSpacing: 0.35, marginBottom: s.px(8) }}>{title.toUpperCase()}</Text>

        {section === "layout" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(7), alignContent: "flex-start" }}>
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
                    width: "48.5%",
                    minHeight: s.tap(48),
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
        ) : null}

        {section === "theme" ? (
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6), alignContent: "flex-start" }}>
            {THEMES.map((item) => {
              const selected = value.theme === item.id;
              const swatch = colorsOf(item, value.mode).primary;
              return colorOption(
                item.id,
                item.name,
                swatch,
                selected,
                `Usar tema ${item.name}`,
                () => onChange({ ...value, theme: item.id, photoOn: false }),
              );
            })}
          </View>
        ) : null}

        {section === "colors" ? (
          <>
            <View style={{ flexDirection: "row", gap: s.px(5), padding: s.px(3), borderRadius: s.px(9), backgroundColor: colors.secondary, marginBottom: s.px(9) }}>
              {([{ id: "buttons", label: "Botões" }, { id: "wallpaper", label: "Wallpaper" }] as const).map((item) => {
                const selected = colorSection === item.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => setColorSection(item.id)}
                    style={{ flex: 1, minHeight: s.tap(31), borderRadius: s.px(7), alignItems: "center", justifyContent: "center", backgroundColor: selected ? colors.card : "transparent" }}
                  >
                    <Text style={{ color: selected ? colors.foreground : colors.mutedForeground, fontSize: s.type(11, 8), fontWeight: selected ? "700" : "500" }}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6), alignContent: "flex-start" }}>
              {colorSection === "buttons"
                ? BUTTON_COLORS.map((item) => colorOption(
                    item.id,
                    item.name,
                    item.color ?? colors.primary,
                    value.buttonColor === item.id,
                    `Cor dos botões: ${item.name}`,
                    () => onChange({ ...value, buttonColor: item.id }),
                  ))
                : WALLPAPER_COLORS.map((item) => colorOption(
                    item.id,
                    item.name,
                    wallpaperColorOf(value.theme, item.id),
                    value.wallpaperColor === item.id,
                    `Cor do wallpaper: ${item.name}`,
                    () => onChange({ ...value, wallpaperColor: item.id }),
                  ))}
            </View>
          </>
        ) : null}
      </View>

      <View style={{ borderTopWidth: 1, borderTopColor: colors.border, paddingTop: s.px(8), marginTop: s.px(6), flexDirection: "row", alignItems: "center", gap: s.px(6) }}>
        <Icon name="checkmark.circle.fill" size={s.px(14)} color={colors.primary} />
        <Text style={{ color: colors.mutedForeground, fontSize: s.type(10, 8) }}>Alterações salvas automaticamente</Text>
      </View>
    </View>
  );
});
