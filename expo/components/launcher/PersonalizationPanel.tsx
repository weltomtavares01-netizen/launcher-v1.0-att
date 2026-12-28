import { memo, useEffect, useMemo, useRef, useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, useWindowDimensions, type ViewStyle } from "react-native";

import { startErrand } from "@/lib/away";
import { BRANDS } from "@/lib/brands";
import { BUTTON_COLORS, WALLPAPER_COLORS, brandOf, cleanVehicle, colorsOf, colorsWithButtonColor, DEFAULT_PERSONALIZATION, type LayoutId, LAYOUTS, type Personalization, showsPhoto, themeOf, type ThemeId, THEMES, VEHICLE_MAX, wallpaperColorOf, withAlpha } from "@/lib/personalization";
import { photoAvailable, pickPhoto } from "@/lib/photo";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { BrandLogo, BrandMark } from "./BrandMark";
import { useScale } from "./scale";
import { Icon, Panel, Pill, SectionTitle, TextButton } from "./ui";
import { StaticHomePreview, type HomePreviewFrame } from "./StaticHomePreview";
import type { InstalledApp } from "@/lib/launcher";
import type { Slot } from "@/lib/shortcuts";
import { ProceduralWallpaper } from "./ProceduralWallpaper";


/** How long the gallery arrows rest before the preview is drawn again: longer than the pause between two touches of
 * someone going through the gallery, so the drawing never lands between them on the head unit. */
const SETTLE_MS = 400;

/** The maker's mark and the vehicle's name at the foot of the home screen, and the theme with its wallpaper. */
export const PersonalizationPanel = memo(function PersonalizationPanel({
  section,
  value,
  onChange,
  onBack,
  previewFrame,
  slots,
  apps,
  light,
  offerDefault,
}: {
  section: "home" | "vehicle";
  value: Personalization;
  onChange: (next: Personalization) => void;
  onBack: () => void;
  previewFrame: HomePreviewFrame;
  slots: Slot[];
  apps: Map<string, InstalledApp>;
  light: boolean;
  offerDefault: boolean;
}) {
  const s = useScale();
  const colors = useThemeColors();
  const viewport = useWindowDimensions();
  // What is being typed keeps its spaces; what is saved is the cleaned name.
  const [text, setText] = useState(value.vehicle);
  const brand = brandOf(value.brand);
  const isDefault =
    value.brand === DEFAULT_PERSONALIZATION.brand && value.vehicle === DEFAULT_PERSONALIZATION.vehicle && value.theme === DEFAULT_PERSONALIZATION.theme &&
    value.layout === DEFAULT_PERSONALIZATION.layout && value.buttonColor === DEFAULT_PERSONALIZATION.buttonColor &&
    value.wallpaperColor === DEFAULT_PERSONALIZATION.wallpaperColor && value.photo === null;
  const photoOn = showsPhoto(value);
  // Said under the photo when the last one chosen could not be kept.
  const [photoFailed, setPhotoFailed] = useState(false);
  // A prévia reaproveita o layout real da HOME com dados congelados e sem interação.
  const [gallery, setGallery] = useState<"layout" | "wallpaper" | "photo" | null>(section === "home" ? "layout" : null);
  const [galleryColumnWidth, setGalleryColumnWidth] = useState(0);
  const [colorPickerOpen, setColorPickerOpen] = useState(false);
  const [colorPickerTab, setColorPickerTab] = useState<"buttons" | "wallpaper">("buttons");
  // Browsing themes and layouts updates only the selected values. Their previews are drawn from native gradients,
  // without loading or decoding wallpaper image files. The launcher itself is recolored once, on leaving.
  const [browsing, setBrowsing] = useState<{ theme?: ThemeId; layout?: LayoutId } | null>(null);
  const browsingRef = useRef(browsing);
  browsingRef.current = browsing;
  const latest = useRef({ value, onChange });
  latest.current = { value, onChange };
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);
  // What the preview draws: what was being browsed when the arrows last rested.
  const [rested, setRested] = useState<{ theme?: ThemeId; layout?: LayoutId } | null>(null);
  /** Makes the choice being browsed, if any, and returns what is now chosen. */
  const commitBrowsing = () => {
    if (settle.current) clearTimeout(settle.current);
    settle.current = null;
    const picked = browsingRef.current;
    const current = latest.current.value;
    if (!picked) return current;
    const next = { ...current, ...(picked.layout ? { layout: picked.layout } : undefined), ...(picked.theme ? { theme: picked.theme, photoOn: false } : undefined) };
    browsingRef.current = null;
    setBrowsing(null);
    setRested(null);
    latest.current.onChange(next);
    return next;
  };
  const browse = (step: { theme?: ThemeId; layout?: LayoutId }) => {
    const picked = { ...browsingRef.current, ...step };
    browsingRef.current = picked;
    setBrowsing(picked);
    if (settle.current) clearTimeout(settle.current);
    settle.current = setTimeout(() => setRested(browsingRef.current), SETTLE_MS);
  };
  // Leaving the screen keeps what was last shown.
  useEffect(() => () => void commitBrowsing(), []);
  const shownLayout = browsing?.layout ?? value.layout;
  const shownTheme = browsing?.theme ?? value.theme;
  const currentLayoutIndex = Math.max(0, LAYOUTS.findIndex((item) => item.id === shownLayout));
  const currentWallpaperIndex = Math.max(0, THEMES.findIndex((item) => item.id === shownTheme));
  // The same procedural background is used in the home preview and in the selected theme tile.
  const previewPhoto = photoOn && !browsing?.theme;
  const previewThemeWallpaper = !previewPhoto && themeOf(shownTheme).wallpaper;
  const hasPreviewWallpaper = previewPhoto || previewThemeWallpaper;
  const previewLayout = rested?.layout ?? value.layout;
  const previewColors = useMemo(
    () => colorsWithButtonColor(colorsOf(themeOf(rested?.theme ?? value.theme), value.mode), value.buttonColor),
    [rested?.theme, value.theme, value.mode, value.buttonColor],
  );
  // The same dimming and see-through card as the home screen, in the previewed theme's colors.
  const previewOverlay = !hasPreviewWallpaper ? undefined : previewPhoto ? withAlpha(previewColors.background, 0.6) : light ? withAlpha("#111820", 0.18) : withAlpha(previewColors.background, 0.2);
  const previewCard = useMemo<ViewStyle | undefined>(
    () => (hasPreviewWallpaper ? { backgroundColor: withAlpha(previewColors.card, light ? 0.92 : 0.78) } : undefined),
    [hasPreviewWallpaper, previewColors, light],
  );
  const changeLayout = (nextIndex: number) => {
    const item = LAYOUTS[nextIndex];
    if (item) browse({ layout: item.id });
  };
  const changeWallpaper = (nextIndex: number) => {
    const item = THEMES[nextIndex];
    if (item) browse({ theme: item.id });
  };

  const choosePhoto = async () => {
    // The picker is one of the system's own screens: the launcher comes back here, not to the start.
    startErrand();
    const chosen = commitBrowsing();
    const picked = await pickPhoto();
    setPhotoFailed(picked === "failed");
    if (picked && picked !== "failed") {
      onChange({ ...chosen, photo: picked.uri, photoOn: true });
      setGallery("photo");
    }
  };

  const rename = (typed: string) => {
    const upper = typed.toUpperCase().slice(0, VEHICLE_MAX);
    setText(upper);
    onChange({ ...value, vehicle: cleanVehicle(upper) });
  };

  const tileW = s.px(150);
  const themeW = s.px(264);
  const label = s.type(20, 12);
  const colorOption = (
    id: string,
    name: string,
    swatch: string,
    selected: boolean,
    accessibilityLabel: string,
    onPress: () => void,
  ) => (
    <Pressable
      key={id}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ selected }}
      onPress={onPress}
      style={{
        width: "31.5%",
        minHeight: s.tap(36),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: s.px(7),
        borderRadius: s.px(9),
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.foreground : colors.border,
        paddingHorizontal: s.px(7),
        paddingVertical: s.px(4),
      }}
    >
      <View style={{ width: s.px(17), height: s.px(17), borderRadius: s.px(9), backgroundColor: swatch, borderWidth: 1, borderColor: colors.border }} />
      <Text className="text-foreground" numberOfLines={1} style={{ fontSize: s.type(11, 8) }}>{name}</Text>
    </Pressable>
  );

  return (
    <Panel title={section === "home" ? "Personalizar tela inicial" : "Personalizar veículo"} onBack={onBack} actions={<BrandMark brand={brand} vehicle={value.vehicle} />}>
      {section === "vehicle" ? (
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: s.px(32) }}>
          <SectionTitle>Nome do veículo</SectionTitle>
          <TextInput
            className="bg-input font-medium text-foreground"
            style={{
              minHeight: s.tap(80),
              borderRadius: s.px(24),
              paddingHorizontal: s.px(28),
              marginTop: s.px(12),
              fontSize: s.type(28, 15),
              letterSpacing: s.type(28, 15) * 0.12,
            }}
            value={text}
            onChangeText={rename}
            placeholder="Nome que aparece na tela inicial"
            placeholderTextColor={colors.mutedForeground}
            accessibilityLabel="Nome do veículo"
            autoCapitalize="characters"
            autoCorrect={false}
            maxLength={VEHICLE_MAX}
            returnKeyType="done"
          />
          {brand ? (
            <View className="flex-row flex-wrap" style={{ gap: s.px(12), marginTop: s.px(16) }}>
              {brand.models.map((model) => (
                <Pill key={model} label={model} selected={value.vehicle === model} onPress={() => rename(model)} />
              ))}
            </View>
          ) : undefined}

          <SectionTitle>Montadora</SectionTitle>
          <View className="flex-row flex-wrap" style={{ gap: s.px(12), marginTop: s.px(12) }}>
            {[...BRANDS, null].map((item) => {
              const selected = (item?.id ?? null) === value.brand;
              return (
                <Pressable
                  key={item?.id ?? "nenhuma"}
                  className={cn("items-center justify-center border-2 bg-secondary active:opacity-60", selected ? "border-primary" : "border-secondary")}
                  style={{ width: tileW, minHeight: s.tap(132), borderRadius: s.px(24), gap: s.px(10), paddingVertical: s.px(12) }}
                  accessibilityRole="button"
                  accessibilityLabel={item?.name ?? "Sem logo"}
                  accessibilityState={{ selected }}
                  onPress={() => onChange({ ...value, brand: item?.id ?? null })}
                >
                  {item ? (
                    <BrandLogo brand={item} size={s.type(56, 26)} color={selected ? colors.primary : colors.foreground} />
                  ) : (
                    <Icon name="xmark" android="close" size={s.type(40, 22)} color={colors.mutedForeground} />
                  )}
                  <Text className={selected ? "text-primary" : "text-muted-foreground"} numberOfLines={1} style={{ fontSize: label, lineHeight: label * 1.3 }}>
                    {item?.name ?? "Sem logo"}
                  </Text>
                </Pressable>
              );
            })}
          </View>



          <View className="flex-row" style={{ marginTop: s.px(32) }}>
            <TextButton
              label="Voltar ao padrão"
              disabled={isDefault}
              onPress={() => {
                setText(DEFAULT_PERSONALIZATION.vehicle);
                onChange({ ...DEFAULT_PERSONALIZATION, mode: value.mode });
              }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      ) : null}
      <Modal visible={section === "home" && gallery !== null} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => { /* A personalização só termina pelo botão Concluir. */ }}>
        <View style={{ flex: 1, backgroundColor: colors.background, paddingHorizontal: s.px(10), paddingTop: s.px(5), paddingBottom: s.px(5) }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: s.px(5) }}>
            <View>
              <Text className="font-semibold text-foreground" style={{ fontSize: s.type(22, 13) }}>Personalizar tela inicial</Text>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(12, 8), marginTop: 1 }}>Escolha o wallpaper e o layout. A launcher muda ao concluir.</Text>
            </View>

          </View>
          <View style={{ flex: 1, minHeight: 0, flexDirection: "row", gap: s.px(10), overflow: "hidden" }}>
            <View style={{ flex: 2.25, minWidth: 0, minHeight: 0, borderRadius: s.px(14), backgroundColor: colors.card, padding: s.px(8), borderWidth: 1, borderColor: colors.border, overflow: "hidden", zIndex: 0, elevation: 0 }}>
              <View style={{ width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: s.px(6) }}>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(16, 10), letterSpacing: 0.8 }}>PRÉVIA DA HOME</Text>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(13, 8) }}>{LAYOUTS[currentLayoutIndex].name} · {previewPhoto ? "Minha foto" : THEMES[currentWallpaperIndex].name}</Text>
              </View>
              <View style={{ width: "100%", flex: 1, minWidth: 0, minHeight: 0, alignItems: "center", justifyContent: "center", backgroundColor: colors.background, borderRadius: s.px(10), padding: s.px(8), overflow: "hidden" }}>
                <StaticHomePreview
                  layout={previewLayout}
                  wallpaperTheme={previewThemeWallpaper ? shownTheme : null}
                  photo={previewPhoto ? value.photo : null}
                  mode={value.mode}
                  wallpaperAccent={wallpaperColorOf(shownTheme, value.wallpaperColor)}
                  overlayColor={previewOverlay}
                  colors={previewColors}
                  frame={previewFrame}
                  brand={brand}
                  vehicle={value.vehicle}
                  slots={slots}
                  apps={apps}
                  cardStyle={previewCard}
                  light={light}
                  offerDefault={offerDefault}
                />
              </View>
            </View>

            <View onLayout={(event) => setGalleryColumnWidth(event.nativeEvent.layout.width)} style={{ flex: 1, minWidth: 0, gap: s.px(8) }}>
              <View style={{ flex: 1, minHeight: 0, borderRadius: s.px(12), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: s.px(10), justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text className="font-semibold text-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.8 }}>GALERIA DE LAYOUTS</Text>
                  <Text className="text-muted-foreground" style={{ fontSize: s.type(11, 8) }}>{currentLayoutIndex + 1}/{LAYOUTS.length}</Text>
                </View>
                <View style={{ flex: 1, minHeight: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: s.px(8) }}>
                  <Pressable
                    disabled={currentLayoutIndex === 0}
                    onPress={() => changeLayout(currentLayoutIndex - 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Layout anterior"
                    style={{ width: s.tap(32), height: s.tap(40), flexShrink: 0, borderRadius: s.px(8), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.primary, opacity: 1, zIndex: 5 }}
                  >
                    <Text style={{ color: colors.foreground, fontSize: s.px(34), lineHeight: s.px(38), fontWeight: "700", includeFontPadding: false }}>‹</Text>
                  </Pressable>
                  <View style={{ flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center" }}>
                    <LayoutSketch layout={LAYOUTS[currentLayoutIndex].id} width={Math.max(s.px(64), Math.min(s.px(240), galleryColumnWidth > 0 ? galleryColumnWidth - s.px(92) : viewport.width * 0.18))} selected />
                    <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(15, 10), marginTop: s.px(8) }}>{LAYOUTS[currentLayoutIndex].name}</Text>
                    <Text className="text-muted-foreground" numberOfLines={2} style={{ fontSize: s.type(11, 8), textAlign: "center", marginTop: s.px(3) }}>{LAYOUTS[currentLayoutIndex].note}</Text>
                  </View>
                  <Pressable
                    disabled={currentLayoutIndex === LAYOUTS.length - 1}
                    onPress={() => changeLayout(currentLayoutIndex + 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Próximo layout"
                    style={{ width: s.tap(32), height: s.tap(40), flexShrink: 0, borderRadius: s.px(8), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.primary, opacity: 1, zIndex: 5 }}
                  >
                    <Text style={{ color: colors.foreground, fontSize: s.px(34), lineHeight: s.px(38), fontWeight: "700", includeFontPadding: false }}>›</Text>
                  </Pressable>
                </View>
              </View>

              <View style={{ flex: 1, minHeight: 0, borderRadius: s.px(12), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: s.px(10), justifyContent: "space-between" }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text className="font-semibold text-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.8 }}>GALERIA DE PAPÉIS DE PAREDE</Text>
                  <Text className="text-muted-foreground" style={{ fontSize: s.type(11, 8) }}>{currentWallpaperIndex + 1}/{THEMES.length}</Text>
                </View>
                <View style={{ flex: 1, minHeight: 0, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: s.px(8) }}>
                  <Pressable
                    disabled={currentWallpaperIndex === 0}
                    onPress={() => changeWallpaper(currentWallpaperIndex - 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Wallpaper anterior"
                    style={{ width: s.tap(32), height: s.tap(40), flexShrink: 0, borderRadius: s.px(8), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.primary, opacity: 1, zIndex: 5 }}
                  >
                    <Text accessible={false} style={{ color: colors.foreground, fontSize: s.px(34), lineHeight: s.px(38), fontWeight: "700", includeFontPadding: false }}>‹</Text>
                  </Pressable>
                  <View style={{ flex: 1, minWidth: 0, alignItems: "center", justifyContent: "center" }}>
                    <View style={{ width: "100%", maxWidth: Math.max(s.px(64), Math.min(s.px(240), galleryColumnWidth > 0 ? galleryColumnWidth - s.px(92) : viewport.width * 0.18)), aspectRatio: 16 / 9, maxHeight: s.px(150), borderRadius: s.px(10), overflow: "hidden", borderWidth: 2, borderColor: !photoOn || browsing?.theme ? colors.primary : colors.border, backgroundColor: colorsOf(themeOf(THEMES[currentWallpaperIndex].id), value.mode).background }}>
                      {THEMES[currentWallpaperIndex].wallpaper
                        ? <ProceduralWallpaper theme={THEMES[currentWallpaperIndex].id} mode={value.mode} accentColor={wallpaperColorOf(THEMES[currentWallpaperIndex].id, value.wallpaperColor)} />
                        : <View style={{ flex: 1, backgroundColor: colorsOf(themeOf(THEMES[currentWallpaperIndex].id), value.mode).background }} />}
                    </View>
                    <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(15, 10), marginTop: s.px(7) }}>{THEMES[currentWallpaperIndex].name}</Text>
                    {value.photo ? (
                      <Pressable onPress={() => onChange({ ...commitBrowsing(), photoOn: true })} style={{ marginTop: s.px(4), paddingHorizontal: s.px(8), paddingVertical: s.px(3), borderRadius: s.px(8), backgroundColor: photoOn ? colors.primary : colors.secondary }}>
                        <Text style={{ fontSize: s.type(10, 8), color: photoOn ? colors.background : colors.foreground }}>Usar minha foto</Text>
                      </Pressable>
                    ) : null}
                  </View>
                  <Pressable
                    disabled={currentWallpaperIndex === THEMES.length - 1}
                    onPress={() => changeWallpaper(currentWallpaperIndex + 1)}
                    accessibilityRole="button"
                    accessibilityLabel="Próximo wallpaper"
                    style={{ width: s.tap(32), height: s.tap(40), flexShrink: 0, borderRadius: s.px(8), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.primary, opacity: 1, zIndex: 5 }}
                  >
                    <Text accessible={false} style={{ color: colors.foreground, fontSize: s.px(34), lineHeight: s.px(38), fontWeight: "700", includeFontPadding: false }}>›</Text>
                  </Pressable>
                </View>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: s.px(8) }}>
                  <Pressable onPress={() => { setGallery(null); void choosePhoto(); }} style={{ flexDirection: "row", alignItems: "center", gap: s.px(5), paddingHorizontal: s.px(10), paddingVertical: s.px(5), borderRadius: s.px(8), backgroundColor: colors.secondary }}>
                    <Icon name="plus" size={s.px(15)} color={colors.foreground} />
                    <Text className="text-foreground" style={{ fontSize: s.type(11, 8) }}>Adicionar foto</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          </View>
          {colorPickerOpen ? (
            <>
              <Pressable
                style={[StyleSheet.absoluteFill, { backgroundColor: "rgba(0,0,0,0.18)", zIndex: 10 }]}
                accessibilityRole="button"
                accessibilityLabel="Fechar seletor de cores"
                onPress={() => setColorPickerOpen(false)}
              />
              <View
                style={{
                  position: "absolute",
                  left: s.px(12),
                  bottom: s.px(58),
                  width: Math.min(s.px(450), viewport.width * 0.48),
                  padding: s.px(12),
                  borderRadius: s.px(15),
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  zIndex: 11,
                  elevation: 12,
                  gap: s.px(10),
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View>
                    <Text className="font-semibold text-foreground" style={{ fontSize: s.type(14, 9) }}>Personalizar cores</Text>
                    <Text className="text-muted-foreground" style={{ fontSize: s.type(10, 8), marginTop: 2 }}>Escolha os detalhes da sua tela inicial</Text>
                  </View>
                  <Pressable onPress={() => setColorPickerOpen(false)} accessibilityRole="button" accessibilityLabel="Fechar">
                    <Icon name="xmark" android="close" size={s.px(18)} color={colors.mutedForeground} />
                  </Pressable>
                </View>
                <View style={{ flexDirection: "row", gap: s.px(6), padding: s.px(3), borderRadius: s.px(10), backgroundColor: colors.secondary }}>
                  {([{ id: "buttons", label: "Botões" }, { id: "wallpaper", label: "Papel de parede" }] as const).map((tab) => {
                    const selected = colorPickerTab === tab.id;
                    return (
                      <Pressable
                        key={tab.id}
                        accessibilityRole="button"
                        accessibilityState={{ selected }}
                        onPress={() => setColorPickerTab(tab.id)}
                        style={{ flex: 1, minHeight: s.tap(30), borderRadius: s.px(8), alignItems: "center", justifyContent: "center", backgroundColor: selected ? colors.card : "transparent" }}
                      >
                        <Text className={selected ? "font-semibold text-foreground" : "text-muted-foreground"} style={{ fontSize: s.type(11, 8) }}>{tab.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(7) }}>
                  {colorPickerTab === "buttons"
                    ? BUTTON_COLORS.map((choice) => colorOption(
                        choice.id,
                        choice.name,
                        choice.color ?? colors.primary,
                        value.buttonColor === choice.id,
                        `Cor dos botões: ${choice.name}`,
                        () => {
                          onChange({ ...value, buttonColor: choice.id });
                          setColorPickerOpen(false);
                        },
                      ))
                    : WALLPAPER_COLORS.map((choice) => colorOption(
                        choice.id,
                        choice.name,
                        wallpaperColorOf(shownTheme, choice.id),
                        value.wallpaperColor === choice.id,
                        `Cor do papel de parede: ${choice.name}`,
                        () => {
                          onChange({ ...value, wallpaperColor: choice.id });
                          setColorPickerOpen(false);
                        },
                      ))}
                </View>
              </View>
            </>
          ) : null}
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingTop: s.px(5), minHeight: s.tap(48) }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Personalizar cores da tela inicial"
              accessibilityState={{ expanded: colorPickerOpen }}
              onPress={() => setColorPickerOpen((open) => !open)}
              style={{
                minHeight: s.tap(40),
                flexDirection: "row",
                alignItems: "center",
                gap: s.px(8),
                borderRadius: s.px(10),
                borderWidth: 1,
                borderColor: colors.border,
                backgroundColor: colors.card,
                paddingHorizontal: s.px(12),
                paddingVertical: s.px(5),
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{ width: s.px(13), height: s.px(13), borderRadius: s.px(7), backgroundColor: BUTTON_COLORS.find((choice) => choice.id === value.buttonColor)?.color ?? colors.primary, borderWidth: 1, borderColor: colors.border }} />
                <View style={{ width: s.px(13), height: s.px(13), borderRadius: s.px(7), marginLeft: -s.px(4), backgroundColor: wallpaperColorOf(shownTheme, value.wallpaperColor), borderWidth: 1, borderColor: colors.card }} />
              </View>
              <Text className="text-foreground" style={{ fontSize: s.type(12, 9) }}>Cores da tela</Text>
              <Icon name={colorPickerOpen ? "chevron.down" : "chevron.up"} size={s.px(15)} color={colors.mutedForeground} />
            </Pressable>
            <TextButton label="Concluir personalização" primary onPress={() => { setColorPickerOpen(false); commitBrowsing(); onBack(); }} />
          </View>
        </View>
      </Modal>
    </Panel>
  );
});

/** A small drawing of where the clock, the player, the volume and the shortcuts sit in a layout. */
function LayoutSketch({ layout, width, selected }: { layout: LayoutId; width: number; selected: boolean }) {
  const s = useScale();
  const colors = useThemeColors();
  const u = width / 264;
  const line = (w: number, h: number, color: string) => <View style={{ width: w * u, height: h * u, borderRadius: (h * u) / 2, backgroundColor: color }} />;
  const card = { backgroundColor: colors.card, borderRadius: 8 * u };
  const tile = (key: number, size: number) => <View key={key} style={{ width: size * u, height: size * u, borderRadius: size * u * 0.28, backgroundColor: colors.secondary }} />;
  return (
    <View
      className="overflow-hidden"
      style={{
        width,
        height: (width * 9) / 16,
        borderRadius: s.px(20),
        borderWidth: 2,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: colors.background,
        padding: 14 * u,
        gap: 8 * u,
      }}
    >
      {layout === "classico" ? (
        <>
          <View className="flex-1 flex-row" style={{ gap: 14 * u }}>
            <View style={{ flex: 11, gap: 6 * u }}>
              {line(62, 12, colors.foreground)}
              {line(84, 4, colors.mutedForeground)}
              <View className="flex-1 items-center justify-end" style={[card, { padding: 8 * u }]}>
                {line(14, 14, colors.primary)}
              </View>
            </View>
            <View className="justify-between" style={{ flex: 14 }}>
              {[0, 1, 2].map((row) => (
                <View key={row} className="flex-row justify-around">
                  {[0, 1, 2].map((column) => tile(column, 22))}
                </View>
              ))}
            </View>
          </View>
          <View className="flex-row items-center justify-between">
            {line(40, 4, colors.mutedForeground)}
            <View className="flex-row" style={{ gap: 6 * u }}>
              {tile(0, 10)}
              {tile(1, 10)}
            </View>
          </View>
        </>
      ) : layout === "painel" ? (
        <View className="flex-1 flex-row" style={{ gap: 8 * u }}>
          <View className="items-center justify-between" style={[card, { width: 26 * u, paddingVertical: 7 * u }]}>
            {line(16, 5, colors.foreground)}
            <View style={{ gap: 4 * u }}>
              {tile(0, 10)}
              {tile(1, 10)}
            </View>
          </View>
          <View className="justify-between" style={{ flex: 14 }}>
            {[0, 1, 2].map((row) => (
              <View key={row} className="flex-row justify-around">
                {[0, 1, 2].map((column) => tile(column, 24))}
              </View>
            ))}
          </View>
          <View style={{ flex: 10, gap: 6 * u }}>
            {line(60, 4, colors.mutedForeground)}
            <View className="flex-1 items-center justify-between" style={[card, { padding: 7 * u }]}>
              <View style={{ alignSelf: "flex-start" }}>{line(48, 5, colors.foreground)}</View>
              {line(14, 14, colors.primary)}
            </View>
          </View>
        </View>
      ) : layout === "minimo" ? (
        <>
          <View className="flex-1 items-center justify-center" style={{ gap: 6 * u }}>
            {line(96, 18, colors.foreground)}
            {line(70, 4, colors.mutedForeground)}
          </View>
          <View className="flex-row items-center justify-between">
            {line(80, 5, colors.foreground)}
            {line(14, 14, colors.primary)}
            {line(40, 4, colors.mutedForeground)}
          </View>
          <View className="flex-row items-center justify-around" style={{ paddingTop: 4 * u }}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => tile(index, 11))}
          </View>
        </>

      ) : layout === "drive" ? (
        <>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center" style={{ gap: 7 * u }}>
              {line(48, 11, colors.foreground)}
              {line(48, 4, colors.mutedForeground)}
            </View>
            {line(34, 5, colors.primary)}
          </View>
          <View className="flex-1 flex-row" style={{ gap: 7 * u }}>
            <View className="flex-1 justify-around" style={{ gap: 6 * u }}>
              {[0, 1, 2].map((row) => (
                <View key={row} className="flex-1 flex-row justify-around" style={{ gap: 6 * u }}>
                  {[0, 1, 2].map((column) => tile(row * 3 + column, 22))}
                </View>
              ))}
            </View>
            <View className="items-center justify-between" style={[card, { width: 86 * u, padding: 8 * u }]}>
              {line(35, 4, colors.mutedForeground)}
              <View className="flex-1 items-center justify-center" style={{ gap: 6 * u }}>
                <View style={{ width: 38 * u, height: 38 * u, borderRadius: 6 * u, backgroundColor: colors.secondary }} />
                {line(48, 5, colors.foreground)}
                {line(32, 4, colors.mutedForeground)}
              </View>
              <View className="flex-row items-center" style={{ gap: 9 * u }}>
                {line(8, 8, colors.mutedForeground)}
                {line(12, 12, colors.primary)}
                {line(8, 8, colors.mutedForeground)}
              </View>
            </View>
          </View>
          <View className="flex-row items-center justify-between">
            {line(52, 4, colors.mutedForeground)}
            <View className="flex-row" style={{ gap: 7 * u }}>
              {tile(0, 10)}
              {tile(1, 10)}
              {tile(2, 10)}
            </View>
          </View>
        </>
      ) : layout === "vertice" ? (
        <View className="flex-1 flex-row" style={{ gap: 8 * u }}>
          <View className="flex-1 justify-between" style={{ paddingVertical: 5 * u }}>
            <View className="flex-row items-end" style={{ gap: 8 * u }}>
              {line(62, 15, colors.foreground)}
              {line(42, 4, colors.mutedForeground)}
            </View>
            <View className="flex-row flex-wrap justify-around" style={{ gap: 8 * u }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => tile(index, 22))}
            </View>
            <View className="flex-row items-center justify-between">
              {line(34, 4, colors.mutedForeground)}
              {line(22, 8, colors.primary)}
            </View>
          </View>
          <View className="items-center justify-between" style={[card, { width: 82 * u, padding: 8 * u }]}>
            <View style={{ alignSelf: "flex-start" }}>{line(42, 4, colors.mutedForeground)}</View>
            <View className="flex-1 items-center justify-center" style={{ width: "100%", gap: 7 * u }}>
              <View style={{ width: "76%", aspectRatio: 1, borderRadius: 7 * u, backgroundColor: colors.secondary }} />
              {line(48, 5, colors.foreground)}
              {line(32, 4, colors.mutedForeground)}
            </View>
            <View className="flex-row items-center justify-around" style={{ width: "100%" }}>
              {line(9, 9, colors.mutedForeground)}
              {line(14, 14, colors.primary)}
              {line(9, 9, colors.mutedForeground)}
            </View>
          </View>
        </View>
      ) : (
        <>
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center" style={{ gap: 8 * u }}>
              {line(46, 10, colors.foreground)}
              {line(56, 4, colors.mutedForeground)}
            </View>
            {line(36, 4, colors.mutedForeground)}
          </View>
          <View className="flex-1 flex-row" style={{ gap: 6 * u }}>
            <View className="flex-1 flex-row items-center" style={[card, { padding: 7 * u, gap: 10 * u }]}>
              <View style={{ height: "100%", aspectRatio: 1, borderRadius: 4 * u, backgroundColor: colors.secondary }} />
              <View className="flex-1 items-center justify-between" style={{ alignSelf: "stretch", paddingVertical: 2 * u }}>
                <View style={{ alignSelf: "flex-start" }}>{line(70, 5, colors.foreground)}</View>
                {line(14, 14, colors.primary)}
              </View>
            </View>
            <View style={[card, { width: 16 * u, borderRadius: 8 * u }]} />
          </View>
          <View className="flex-row items-center justify-around" style={[card, { paddingVertical: 6 * u }]}>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => tile(index, 11))}
          </View>
        </>
      )}
    </View>
  );
}
