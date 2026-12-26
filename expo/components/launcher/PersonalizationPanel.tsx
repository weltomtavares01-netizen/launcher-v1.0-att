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

          <SectionTitle>Meu carro na tela inicial</SectionTitle>
          <Text className="text-muted-foreground" style={{ fontSize: label, lineHeight: label * 1.35, marginTop: s.px(8) }}>
            Escolha o modelo e a geração do veículo para personalizar a tela inicial.
          </Text>
          <View className="flex-row flex-wrap" style={{ gap: s.px(12), marginTop: s.px(14) }}>
            {[
              { model: "Logan", brand: "renault", generations: ["2007–2010", "2011–2013", "2014–2020", "2021–atual"] },
              { model: "Gol", brand: "volkswagen", generations: ["Quadrado", "G2 (Bolinha)", "G3", "G4", "G5", "G6", "G7"] },
              { model: "Uno", brand: "fiat", generations: ["Uno quadrado", "Novo Uno", "Uno 2015–2021"] },
              { model: "Corsa", brand: "chevrolet", generations: ["Wind", "Corsa II", "Corsa 2002–2012"] },
            ].map((car) => (
              <Pill key={car.model} label={car.model} selected={value.vehicleModel === car.model}
                onPress={() => onChange({ ...value, brand: car.brand, vehicle: car.model.toUpperCase(), vehicleModel: car.model, vehicleGeneration: car.generations[0]! })} />
            ))}
          </View>
          {(() => {
            const generations =
              value.vehicleModel === "Gol" ? ["Quadrado", "G2 (Bolinha)", "G3", "G4", "G5", "G6", "G7"] :
              value.vehicleModel === "Uno" ? ["Uno quadrado", "Novo Uno", "Uno 2015–2021"] :
              value.vehicleModel === "Corsa" ? ["Wind", "Corsa II", "Corsa 2002–2012"] :
              ["2007–2010", "2011–2013", "2014–2020", "2021–atual"];
            return <View className="flex-row flex-wrap" style={{ gap: s.px(12), marginTop: s.px(12) }}>
              {generations.map((generation) => <Pill key={generation} label={generation}
                selected={value.vehicleGeneration === generation}
                onPress={() => onChange({ ...value, vehicleGeneration: generation })} />)}
            </View>;
          })()}
          <Text className="text-muted-foreground" style={{ fontSize: s.type(18, 11), lineHeight: s.type(18, 11) * 1.35, marginTop: s.px(10) }}>
            Selecionado: {value.vehicleModel} · {value.vehicleGeneration}
          </Text>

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
