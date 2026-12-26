import { Image } from "expo-image";
import { useState, type ReactNode } from "react";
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
  value,
  onChange,
  onBack,
  homePreview,
  homePreviewWidth,
  homePreviewHeight,
}: {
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
  const [galleryIndex, setGalleryIndex] = useState(0);
  const previewScale = Math.min((viewport.width * 0.92) / homePreviewWidth, (viewport.height * 0.66) / homePreviewHeight);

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
    <Panel title="Personalização" onBack={onBack} actions={<BrandMark brand={brand} vehicle={value.vehicle} />}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: s.px(32) }}>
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
                    setGalleryIndex(Math.max(0, LAYOUTS.findIndex((item) => item.id === value.layout)));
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
                    setGalleryIndex(Math.max(0, THEMES.findIndex((item) => item.id === value.theme)));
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
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={gallery !== null} animationType="fade" presentationStyle="fullScreen" onRequestClose={() => setGallery(null)}>
        <View style={{ flex: 1, backgroundColor: colors.background, paddingTop: s.px(18), paddingBottom: s.px(16) }}>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", paddingHorizontal: s.px(28), paddingBottom: s.px(12) }}>
            <View style={{ flex: 1 }}>
              <Text className="font-semibold text-foreground" style={{ fontSize: s.type(28, 16) }}>
                {gallery === "layout" ? "Prévia dos layouts" : "Prévia da tela inicial"}
              </Text>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(16, 10), marginTop: 3 }}>
                {gallery === "layout" ? "Deslize para os lados e compare cada tela HOME." : "Veja como o papel de parede ficará na sua tela HOME."}
              </Text>
            </View>
            <Pressable onPress={() => setGallery(null)} accessibilityRole="button" accessibilityLabel="Fechar galeria" style={{ width: s.tap(52), height: s.tap(52), borderRadius: 30, alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary }}>
              <Icon name="x" size={s.px(24)} color={colors.foreground} />
            </Pressable>
          </View>
          <ScrollView
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            contentOffset={{ x: galleryIndex * viewport.width, y: 0 }}
            onMomentumScrollEnd={(event) => setGalleryIndex(Math.max(0, Math.round(event.nativeEvent.contentOffset.x / Math.max(1, viewport.width))))}
            style={{ flex: 1 }}
          >
            {gallery === "layout" ? LAYOUTS.map((item) => (
              <View key={item.id} style={{ width: viewport.width, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: s.px(18), gap: s.px(12) }}>
                <View style={{ width: homePreviewWidth * previewScale, height: homePreviewHeight * previewScale, overflow: "hidden", borderRadius: s.px(12), borderWidth: 2, borderColor: item.id === LAYOUTS[galleryIndex]?.id ? colors.primary : colors.border }}>
                  <View style={{ position: "absolute", left: -(homePreviewWidth * (1 - previewScale)) / 2, top: -(homePreviewHeight * (1 - previewScale)) / 2, width: homePreviewWidth, height: homePreviewHeight, transform: [{ scale: previewScale }] }}>
                    {homePreview(item.id, value.theme)}
                  </View>
                </View>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(26, 15) }}>{item.name}</Text>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(17, 11), textAlign: "center" }}>{item.note}</Text>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9) }}>{galleryIndex + 1} de {LAYOUTS.length} · deslize para comparar</Text>
              </View>
            )) : gallery === "wallpaper" ? THEMES.map((item) => (
              <View key={item.id} style={{ width: viewport.width, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: s.px(18), gap: s.px(12) }}>
                <View style={{ width: homePreviewWidth * previewScale, height: homePreviewHeight * previewScale, overflow: "hidden", borderRadius: s.px(12), borderWidth: 2, borderColor: item.id === THEMES[galleryIndex]?.id ? colors.primary : colors.border }}>
                  <View style={{ position: "absolute", left: -(homePreviewWidth * (1 - previewScale)) / 2, top: -(homePreviewHeight * (1 - previewScale)) / 2, width: homePreviewWidth, height: homePreviewHeight, transform: [{ scale: previewScale }] }}>
                    {homePreview(value.layout, item.id)}
                  </View>
                </View>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(26, 15) }}>{item.name}</Text>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9) }}>{galleryIndex + 1} de {THEMES.length} · deslize para comparar os visuais</Text>
              </View>
            )) : (
              <View style={{ width: viewport.width, flex: 1, alignItems: "center", justifyContent: "center", paddingHorizontal: s.px(18), gap: s.px(12) }}>
                <View style={{ width: homePreviewWidth * previewScale, height: homePreviewHeight * previewScale, overflow: "hidden", borderRadius: s.px(12), borderWidth: 2, borderColor: colors.primary }}>
                  <View style={{ position: "absolute", left: -(homePreviewWidth * (1 - previewScale)) / 2, top: -(homePreviewHeight * (1 - previewScale)) / 2, width: homePreviewWidth, height: homePreviewHeight, transform: [{ scale: previewScale }] }}>
                    {homePreview(value.layout, value.theme)}
                  </View>
                </View>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(24, 14) }}>Seu papel de parede</Text>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(15, 10) }}>Prévia da tela HOME com a sua foto.</Text>
              </View>
            )}
          </ScrollView>
          <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", gap: s.px(8), paddingVertical: s.px(10) }}>
            {Array.from({ length: gallery === "layout" ? LAYOUTS.length : gallery === "wallpaper" ? THEMES.length : 1 }).map((_, index) => (
              <View key={index} style={{ width: index === galleryIndex ? s.px(22) : s.px(7), height: s.px(7), borderRadius: 10, backgroundColor: index === galleryIndex ? colors.primary : colors.border }} />
            ))}
          </View>
          <View style={{ flexDirection: "row", justifyContent: "center", paddingHorizontal: s.px(24), paddingTop: s.px(8) }}>
            <TextButton
              label={gallery === "layout" ? "Usar este layout" : gallery === "wallpaper" ? "Usar este tema" : "Usar este papel de parede"}
              primary
              onPress={() => {
                if (gallery === "layout") onChange({ ...value, layout: LAYOUTS[Math.min(galleryIndex, LAYOUTS.length - 1)]!.id });
                if (gallery === "wallpaper") onChange({ ...value, theme: THEMES[Math.min(galleryIndex, THEMES.length - 1)]!.id });
                if (gallery === "photo") onChange({ ...value, photoOn: true });
                setGallery(null);
              }}
            />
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
