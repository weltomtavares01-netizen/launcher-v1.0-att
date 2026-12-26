import { Image } from "expo-image";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { startErrand } from "@/lib/away";
import { BRANDS } from "@/lib/brands";
import { brandOf, cleanVehicle, colorsOf, DEFAULT_PERSONALIZATION, type LayoutId, LAYOUTS, type Personalization, showsPhoto, THEMES, VEHICLE_MAX } from "@/lib/personalization";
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
}: {
  value: Personalization;
  onChange: (next: Personalization) => void;
  onBack: () => void;
}) {
  const s = useScale();
  const colors = useThemeColors();
  // What is being typed keeps its spaces; what is saved is the cleaned name.
  const [text, setText] = useState(value.vehicle);
  const brand = brandOf(value.brand);
  const isDefault =
    value.brand === DEFAULT_PERSONALIZATION.brand && value.vehicle === DEFAULT_PERSONALIZATION.vehicle && value.theme === DEFAULT_PERSONALIZATION.theme &&
    value.layout === DEFAULT_PERSONALIZATION.layout && value.photo === null;
  const photoOn = showsPhoto(value);
  // Said under the photo when the last one chosen could not be kept.
  const [photoFailed, setPhotoFailed] = useState(false);

  const choosePhoto = async () => {
    // The picker is one of the system's own screens: the launcher comes back here, not to the start.
    startErrand();
    const picked = await pickPhoto();
    setPhotoFailed(picked === "failed");
    if (picked && picked !== "failed") onChange({ ...value, photo: picked.uri, photoOn: true });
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
                  onPress={() => onChange({ ...value, layout: layout.id })}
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
          <HomeThemePreview value={value} />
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
                  onPress={() => onChange({ ...value, theme: theme.id })}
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
              onPress={() => (value.photo ? onChange({ ...value, photoOn: true }) : choosePhoto())}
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
    </Panel>
  );
}

function HomeThemePreview({ value }: { value: Personalization }) {
  const s = useScale();
  const theme = THEMES.find((item) => item.id === value.theme) ?? THEMES[0];
  const colors = colorsOf(theme, value.mode);
  const brand = brandOf(value.brand);
  const wallpaper = value.photoOn && value.photo ? { uri: value.photo } : (value.mode === "claro" ? WALLPAPER_THUMBS_LIGHT : WALLPAPER_THUMBS)[theme.id];
  const icons = ["music.note", "play.rectangle", "folder", "dot.radiowaves.left.and.right", "wave.3.right", "square.grid.2x2"];
  return (
    <View style={{ width: "100%", aspectRatio: 16 / 9, marginTop: s.px(12), padding: s.px(14), borderRadius: s.px(16), overflow: "hidden", borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.background }}>
      {wallpaper ? <Image source={wallpaper} contentFit="cover" style={{ position: "absolute", top: 0, right: 0, bottom: 0, left: 0, opacity: 0.45 }} /> : null}
      <View style={{ flex: 1, justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View>
            <Text style={{ color: colors.foreground, fontSize: s.type(28, 14), fontWeight: "300" }}>09:41</Text>
            <Text style={{ color: colors.mutedForeground, fontSize: s.type(10, 7) }}>SEXTA-FEIRA · 26 DE DEZEMBRO</Text>
          </View>
          <Icon name="bluetooth" size={s.px(18)} color={colors.mutedForeground} />
        </View>
        <View style={{ flex: 1, flexDirection: "row", gap: s.px(10), paddingVertical: s.px(8) }}>
          <View style={{ flex: 1, borderRadius: s.px(12), borderWidth: 1, borderColor: colors.border, backgroundColor: colors.card + "e8", padding: s.px(10), justifyContent: "space-between" }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: s.px(8) }}>
              <View style={{ width: s.px(38), height: s.px(38), borderRadius: s.px(7), backgroundColor: colors.secondary, alignItems: "center", justifyContent: "center" }}>
                <Icon name="music.note" size={s.px(20)} color={colors.primary} />
              </View>
              <View style={{ flex: 1, gap: 4 }}>
                <View style={{ width: "85%", height: 5, borderRadius: 4, backgroundColor: colors.foreground }} />
                <View style={{ width: "55%", height: 4, borderRadius: 4, backgroundColor: colors.mutedForeground }} />
              </View>
            </View>
            <View style={{ height: 3, backgroundColor: colors.secondary, borderRadius: 3 }}>
              <View style={{ width: "58%", height: 3, backgroundColor: colors.primary, borderRadius: 3 }} />
            </View>
            <View style={{ flexDirection: "row", justifyContent: "center", alignItems: "center", gap: s.px(14) }}>
              <Icon name="backward.end.fill" size={s.px(15)} color={colors.foreground} />
              <View style={{ width: s.px(25), height: s.px(25), borderRadius: 20, backgroundColor: colors.primary, alignItems: "center", justifyContent: "center" }}>
                <Icon name="play.fill" size={s.px(13)} color={colors.primaryForeground} />
              </View>
              <Icon name="forward.end.fill" size={s.px(15)} color={colors.foreground} />
            </View>
          </View>
          <View style={{ flex: 1, flexDirection: "row", flexWrap: "wrap", justifyContent: "center", alignContent: "center", gap: s.px(6) }}>
            {icons.map((name) => <View key={name} style={{ width: "29%", aspectRatio: 1.15, borderRadius: s.px(8), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, alignItems: "center", justifyContent: "center" }}><Icon name={name as any} size={s.px(19)} color={colors.primary} /></View>)}
          </View>
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: s.px(6) }}>
            {brand ? <BrandLogo brand={brand} size={s.px(19)} color={colors.foreground} /> : null}
            <Text style={{ color: colors.foreground, fontSize: s.type(11, 8), letterSpacing: 1.2 }}>{value.vehicle}</Text>
          </View>
          <View style={{ flexDirection: "row", alignItems: "center", gap: s.px(8) }}>
            <Icon name="volume-2" size={s.px(15)} color={colors.mutedForeground} />
            <Icon name={value.mode === "claro" ? "sun.max.fill" : "moon.fill"} size={s.px(15)} color={colors.primary} />
          </View>
        </View>
      </View>
    </View>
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
