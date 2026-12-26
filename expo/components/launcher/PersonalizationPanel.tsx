import { Image } from "expo-image";
import { useEffect, useState, type ReactNode } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, Text, TextInput, View, useWindowDimensions } from "react-native";

import { startErrand } from "@/lib/away";
import { BRANDS } from "@/lib/brands";
import { brandOf, cleanVehicle, colorsOf, DEFAULT_PERSONALIZATION, type LayoutId, LAYOUTS, type Personalization, showsPhoto, THEMES, type ThemeId, VEHICLE_MAX } from "@/lib/personalization";
import { photoAvailable, pickPhoto } from "@/lib/photo";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { BrandLogo, BrandMark } from "./BrandMark";
import { useScale } from "./scale";
import { Icon, Panel, Pill, SectionTitle, TextButton } from "./ui";
import { WALLPAPER_THUMBS, WALLPAPER_THUMBS_LIGHT } from "./wallpapers";

/** The maker's mark and the vehicle's name at the foot of the home screen, and the theme with its wallpaper. */
export function PersonalizationPanel({
  section,
  value,
  onChange,
  onBack,
  homePreview,
  homePreviewWidth,
  homePreviewHeight,
}: {
  section: "home" | "vehicle";
  value: Personalization;
  onChange: (next: Personalization) => void;
  onBack: () => void;
  homePreview: (layout: LayoutId, theme?: ThemeId) => ReactNode;
  homePreviewWidth: number;
  homePreviewHeight: number;
}) {
  const s = useScale();
  const colors = useThemeColors();
  const viewport = useWindowDimensions();
  // What is being typed keeps its spaces; what is saved is the cleaned name.
  const [text, setText] = useState(value.vehicle);
  const brand = brandOf(value.brand);
  const isDefault =
    value.brand === DEFAULT_PERSONALIZATION.brand && value.vehicle === DEFAULT_PERSONALIZATION.vehicle && value.theme === DEFAULT_PERSONALIZATION.theme &&
    value.layout === DEFAULT_PERSONALIZATION.layout && value.photo === null;
  const photoOn = showsPhoto(value);
  // Said under the photo when the last one chosen could not be kept.
  const [photoFailed, setPhotoFailed] = useState(false);
  const [gallery, setGallery] = useState<"layout" | "wallpaper" | "photo" | null>(null);
  useEffect(() => {
    // Ao entrar em Personalizar tela inicial, abrir diretamente a galeria unificada.
    if (section === "home") setGallery("layout");
  }, [section]);
  const [galleryIndex, setGalleryIndex] = useState(0);
  const [previewBox, setPreviewBox] = useState({ width: 0, height: 0 });
  const previewScale = previewBox.width > 0 && previewBox.height > 0
    ? Math.min((previewBox.width - s.px(24)) / homePreviewWidth, (previewBox.height - s.px(24)) / homePreviewHeight)
    : Math.min((viewport.width * 0.52) / homePreviewWidth, (viewport.height * 0.62) / homePreviewHeight);

  const choosePhoto = async () => {
    // The picker is one of the system's own screens: the launcher comes back here, not to the start.
    startErrand();
    const picked = await pickPhoto();
    setPhotoFailed(picked === "failed");
    if (picked && picked !== "failed") {
      onChange({ ...value, photo: picked.uri, photoOn: true });
      setGalleryIndex(0);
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

  return (
    <Panel title={section === "home" ? "Personalizar tela inicial" : "Personalizar veículo"} onBack={onBack} actions={<BrandMark brand={brand} vehicle={value.vehicle} />}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: s.px(32) }}>
          {section === "home" ? (
            <>
          <SectionTitle>Layout da tela inicial</SectionTitle>
          <View className="flex-row flex-wrap" style={{ gap: s.px(20), marginTop: s.px(12) }}>
            {LAYOUTS.map((layout) => {
              const selected = layout.id === value.layout;
              return (
                <Pressable
                  key={layout.id}
                  className="active:opacity-60"
                  style={{ width: themeW, minHeight: 44, gap: s.px(8) }}
                  accessibilityRole="button"
                  accessibilityLabel={`Layout ${layout.name}`}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setGalleryIndex(LAYOUTS.findIndex((item) => item.id === layout.id));
                    setGallery("layout");
                  }}
                >
                  <LayoutSketch layout={layout.id} width={themeW} selected={selected} />
                  <Text className={cn("font-medium", selected ? "text-primary" : "text-foreground")} numberOfLines={1} style={{ fontSize: label, lineHeight: label * 1.3 }}>
                    {layout.name}
                  </Text>
                  <Text className="text-muted-foreground" numberOfLines={2} style={{ fontSize: s.type(18, 11), lineHeight: s.type(18, 11) * 1.3 }}>
                    {layout.note}
                  </Text>
                </Pressable>
              );
            })}
          </View>

            </>
          ) : (
            <>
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

            </>
          )}

          {section === "home" ? (
            <>
          <SectionTitle>Modo</SectionTitle>
          <View className="flex-row flex-wrap" style={{ gap: s.px(16), marginTop: s.px(12) }}>
            <Pill label="Escuro" selected={value.mode === "escuro"} onPress={() => onChange({ ...value, mode: "escuro" })} />
            <Pill label="Claro (dia)" selected={value.mode === "claro"} onPress={() => onChange({ ...value, mode: "claro" })} />
          </View>

          <SectionTitle>Tema e wallpaper</SectionTitle>
          <View className="flex-row flex-wrap" style={{ gap: s.px(20), marginTop: s.px(12) }}>
            {THEMES.map((theme) => {
              const selected = theme.id === value.theme;
              const wallpaper = (value.mode === "claro" ? WALLPAPER_THUMBS_LIGHT : WALLPAPER_THUMBS)[theme.id];
              const tones = colorsOf(theme, value.mode);
              return (
                <Pressable
                  key={theme.id}
                  className="active:opacity-60"
                  style={{ width: themeW, minHeight: 44, gap: s.px(8) }}
                  accessibilityRole="button"
                  accessibilityLabel={`Tema ${theme.name}`}
                  accessibilityState={{ selected }}
                  onPress={() => {
                    setGalleryIndex(THEMES.findIndex((item) => item.id === theme.id));
                    setGallery("wallpaper");
                  }}
                >
                  <View
                    className="overflow-hidden"
                    style={{
                      width: themeW,
                      height: (themeW * 9) / 16,
                      borderRadius: s.px(20),
                      borderWidth: 2,
                      borderColor: selected ? colors.primary : tones.border,
                      backgroundColor: tones.background,
                    }}
                  >
                    {wallpaper ? <Image source={wallpaper} contentFit="cover" style={{ width: "100%", height: "100%" }} /> : undefined}
                    {/* The theme's own accent and surfaces, so the colors are seen before choosing. */}
                    <View className="absolute flex-row items-center" style={{ left: s.px(14), bottom: s.px(12), gap: s.px(8) }}>
                      <View style={{ width: s.px(40), height: s.px(14), borderRadius: s.px(7), backgroundColor: tones.primary }} />
                      <View style={{ width: s.px(22), height: s.px(14), borderRadius: s.px(7), backgroundColor: tones.secondary }} />
                    </View>
                  </View>
                  <Text className={cn("font-medium", selected ? "text-primary" : "text-foreground")} numberOfLines={1} style={{ fontSize: label, lineHeight: label * 1.3 }}>
                    {theme.name}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <SectionTitle>Sua foto de fundo</SectionTitle>
          <View className="flex-row flex-wrap items-center" style={{ gap: s.px(24), marginTop: s.px(12) }}>
            <Pressable
              className="items-center justify-center overflow-hidden bg-secondary active:opacity-60"
              style={{
                width: themeW,
                height: (themeW * 9) / 16,
                borderRadius: s.px(20),
                borderWidth: 2,
                borderColor: photoOn ? colors.primary : colors.border,
                opacity: photoAvailable || value.photo ? 1 : 0.4,
              }}
              accessibilityRole="button"
              accessibilityLabel={value.photo ? "Usar minha foto como fundo" : "Escolher foto"}
              accessibilityState={{ selected: photoOn, disabled: !photoAvailable && !value.photo }}
              disabled={!photoAvailable && !value.photo}
              onPress={() => {
                if (value.photo) {
                  onChange({ ...value, photoOn: true });
                  setGalleryIndex(0);
                  setGallery("photo");
                } else {
                  void choosePhoto();
                }
              }}
            >
              {value.photo ? (
                <Image source={{ uri: value.photo }} contentFit="cover" style={{ width: "100%", height: "100%" }} />
              ) : (
                <Icon name="photo" android="image" size={s.type(56, 28)} color={colors.mutedForeground} />
              )}
            </Pressable>
            <View style={{ flex: 1, minWidth: s.px(320), gap: s.px(16) }}>
              <Text className="text-muted-foreground" style={{ fontSize: label, lineHeight: label * 1.35 }}>
                {!photoAvailable
                  ? "Escolher uma foto funciona no aparelho, não nesta prévia."
                  : photoFailed
                    ? "Não foi possível guardar essa foto. Tente outra."
                    : "A foto fica no lugar do wallpaper. As cores continuam as do tema escolhido."}
              </Text>
              <View className="flex-row flex-wrap" style={{ gap: s.px(12) }}>
                {value.photo ? (
                  <>
                    <Pill label="Usar foto" selected={photoOn} onPress={() => onChange({ ...value, photoOn: true })} />
                    <Pill label="Usar wallpaper do tema" selected={!photoOn} onPress={() => onChange({ ...value, photoOn: false })} />
                    <Pill label="Trocar foto" onPress={choosePhoto} />
                    <Pill
                      label="Remover foto"
                      onPress={() => {
                        setPhotoFailed(false);
                        onChange({ ...value, photo: null, photoOn: false });
                      }}
                    />
                  </>
                ) : (
                  <TextButton label="Escolher foto" primary disabled={!photoAvailable} onPress={choosePhoto} />
                )}
              </View>
            </View>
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
            </>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={section === "home" && gallery !== null} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => setGallery(null)}>
        <View style={{ flex: 1, backgroundColor: colors.background, paddingHorizontal: s.px(10), paddingTop: s.px(5), paddingBottom: s.px(5) }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingBottom: s.px(5) }}>
            <View>
              <Text className="font-semibold text-foreground" style={{ fontSize: s.type(22, 13) }}>Personalizar tela inicial</Text>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(12, 8), marginTop: 1 }}>Escolha o wallpaper e o layout. A prévia atualiza na hora.</Text>
            </View>
            <Pressable onPress={() => setGallery(null)} accessibilityRole="button" accessibilityLabel="Fechar galeria" style={{ width: s.tap(38), height: s.tap(38), borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary }}>
              <Icon name="x" size={s.px(22)} color={colors.foreground} />
            </Pressable>
          </View>
          <View style={{ flex: 1, minHeight: 0, flexDirection: "row", gap: s.px(10) }}>
            <View style={{ flex: 2.25, minWidth: 0, borderRadius: s.px(14), backgroundColor: colors.card, padding: s.px(8), borderWidth: 1, borderColor: colors.border }}>
              <View style={{ width: "100%", flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: s.px(6) }}>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(16, 10), letterSpacing: 0.8 }}>PRÉVIA DA HOME</Text>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(13, 8) }}>{LAYOUTS.find((item) => item.id === value.layout)?.name} · {photoOn ? "Minha foto" : THEMES.find((item) => item.id === value.theme)?.name}</Text>
              </View>
              <View onLayout={(event) => {
                const { width, height } = event.nativeEvent.layout;
                setPreviewBox((current) => current.width === width && current.height === height ? current : { width, height });
              }} style={{ width: "100%", flex: 1, alignItems: "center", justifyContent: "center", overflow: "hidden", backgroundColor: colors.background, borderRadius: s.px(10), padding: s.px(4) }}>
                <View style={{ width: homePreviewWidth * previewScale, height: homePreviewHeight * previewScale, overflow: "hidden", borderRadius: s.px(8), borderWidth: 1, borderColor: colors.border, backgroundColor: "#080808" }}>
                  <View style={{ position: "absolute", left: -(homePreviewWidth * (1 - previewScale)) / 2, top: -(homePreviewHeight * (1 - previewScale)) / 2, width: homePreviewWidth, height: homePreviewHeight, transform: [{ scale: previewScale }] }}>
                    {homePreview(value.layout, value.theme)}
                  </View>
                </View>
              </View>
            </View>

            <View style={{ flex: 1, minWidth: 0, gap: s.px(8) }}>
              <View style={{ flex: 1, minHeight: 0, borderRadius: s.px(12), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: s.px(8) }}>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.8, marginBottom: s.px(6) }}>GALERIA DE LAYOUTS</Text>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(7), paddingBottom: s.px(4) }}>
                  {LAYOUTS.map((item) => {
                    const selected = item.id === value.layout;
                    return (
                      <Pressable key={item.id} onPress={() => onChange({ ...value, layout: item.id })} accessibilityRole="button" accessibilityState={{ selected }} style={{ width: "48%", flexGrow: 1, borderRadius: s.px(8), padding: s.px(5), borderWidth: selected ? 2 : 1, borderColor: selected ? colors.primary : colors.border, backgroundColor: colors.background }}>
                        <LayoutSketch layout={item.id} width={s.px(120)} selected={selected} />
                        <Text className={selected ? "font-semibold text-primary" : "text-foreground"} numberOfLines={1} style={{ fontSize: s.type(12, 8), marginTop: s.px(4), textAlign: "center" }}>{item.name}</Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>

              <View style={{ flex: 1, minHeight: 0, borderRadius: s.px(12), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, padding: s.px(8) }}>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(14, 9), letterSpacing: 0.8, marginBottom: s.px(6) }}>GALERIA DE PAPÉIS DE PAREDE</Text>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(7), paddingBottom: s.px(4) }}>
                  {THEMES.map((item) => {
                    const thumb = (value.mode === "claro" ? WALLPAPER_THUMBS_LIGHT : WALLPAPER_THUMBS)[item.id];
                    const selected = item.id === value.theme && !photoOn;
                    return (
                      <Pressable key={item.id} onPress={() => onChange({ ...value, theme: item.id, photoOn: false })} accessibilityRole="button" accessibilityState={{ selected }} style={{ width: "48%", flexGrow: 1, borderRadius: s.px(8), overflow: "hidden", borderWidth: selected ? 2 : 1, borderColor: selected ? colors.primary : colors.border, backgroundColor: colors.background }}>
                        <View style={{ height: s.px(62), overflow: "hidden" }}>
                          {thumb ? <Image source={thumb} contentFit="cover" style={{ width: "100%", height: "100%" }} /> : null}
                        </View>
                        <Text className={selected ? "font-semibold text-primary" : "text-foreground"} numberOfLines={1} style={{ fontSize: s.type(12, 8), paddingHorizontal: s.px(5), paddingVertical: s.px(4), textAlign: "center" }}>{item.name}</Text>
                      </Pressable>
                    );
                  })}
                  {value.photo ? (
                    <Pressable onPress={() => onChange({ ...value, photoOn: true })} style={{ width: "48%", flexGrow: 1, minHeight: s.px(58), justifyContent: "center", alignItems: "center", borderRadius: s.px(8), borderWidth: photoOn ? 2 : 1, borderColor: photoOn ? colors.primary : colors.border, backgroundColor: colors.background }}>
                      <Text className={photoOn ? "font-semibold text-primary" : "text-foreground"} style={{ fontSize: s.type(12, 8) }}>Minha foto</Text>
                    </Pressable>
                  ) : null}
                  <Pressable onPress={() => { setGallery(null); void choosePhoto(); }} style={{ width: "48%", flexGrow: 1, minHeight: s.px(58), justifyContent: "center", alignItems: "center", borderRadius: s.px(8), backgroundColor: colors.secondary }}>
                    <Icon name="plus" size={s.px(18)} color={colors.foreground} />
                    <Text className="text-foreground" style={{ fontSize: s.type(11, 7), marginTop: 2 }}>Adicionar foto</Text>
                  </Pressable>
                </ScrollView>
              </View>
            </View>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "flex-end", paddingTop: s.px(4) }}>
            <TextButton label="Concluir personalização" primary onPress={() => setGallery(null)} />
          </View>
        </View>
      </Modal>
    </Panel>
  );
}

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
