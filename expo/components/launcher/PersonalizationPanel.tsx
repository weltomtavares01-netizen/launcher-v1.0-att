import { memo, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, TextInput, View } from "react-native";

import { startErrand } from "@/lib/away";
import { BRANDS } from "@/lib/brands";
import {
  BUTTON_COLORS,
  WALLPAPER_COLORS,
  brandOf,
  cleanVehicle,
  colorsOf,
  DEFAULT_PERSONALIZATION,
  type LayoutId,
  LAYOUTS,
  type Personalization,
  showsPhoto,
  THEMES,
  VEHICLE_MAX,
  wallpaperColorOf,
} from "@/lib/personalization";
import { pickPhoto } from "@/lib/photo";
import { deleteOfflineMap, downloadCurrentOfflineArea, listOfflineMaps, requestGpsPermission, resumeOfflineMaps, type OfflineMapSummary } from "@/lib/gps-offline";
import { useThemeColors } from "@/lib/theme";

import { BrandLogo } from "./BrandMark";
import { LAUNCHER_FONTS } from "./LauncherText";
import { useScale } from "./scale";
import { Icon, Pill, TextButton } from "./ui";

type CustomizeTab = "layout" | "theme" | "colors" | "fonts" | "vehicle" | "gps";

export const PersonalizationPanel = memo(function PersonalizationPanel({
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
  const [tab, setTab] = useState<CustomizeTab>("layout");
  const [vehicleText, setVehicleText] = useState(value.vehicle);
  const [photoFailed, setPhotoFailed] = useState(false);
  const [gridW, setGridW] = useState(0);
  const [gpsBusy, setGpsBusy] = useState(false);
  const [gpsProgress, setGpsProgress] = useState(0);
  const [gpsError, setGpsError] = useState("");
  const [offlineMaps, setOfflineMaps] = useState<OfflineMapSummary[]>([]);
  const brand = brandOf(value.brand);
  const photoOn = showsPhoto(value);

  const update = (patch: Partial<Personalization>) => {
    onChange({ ...value, ...patch });
  };

  useEffect(() => {
    if (tab !== "gps") return;
    let active = true;
    resumeOfflineMaps()
      .then(() => listOfflineMaps())
      .then((maps) => { if (active) setOfflineMaps(maps); })
      .catch((error) => { if (active) setGpsError(error instanceof Error ? error.message : "Não foi possível carregar os mapas."); });
    return () => { active = false; };
  }, [tab]);

  const enableGps = async () => {
    setGpsBusy(true);
    setGpsError("");
    try {
      const granted = await requestGpsPermission();
      if (!granted) throw new Error("Permissão de localização negada. Ative a localização nas configurações do Android.");
      update({ gpsEnabled: true });
    } catch (error) {
      setGpsError(error instanceof Error ? error.message : "Não foi possível ativar o GPS neste aparelho.");
    } finally {
      setGpsBusy(false);
    }
  };

  const downloadMap = async () => {
    setGpsBusy(true);
    setGpsProgress(0);
    setGpsError("");
    try {
      await downloadCurrentOfflineArea((progress, error) => {
        setGpsProgress(progress);
        if (error) setGpsError(error);
      });
      const maps = await listOfflineMaps();
      setOfflineMaps(maps);
    } catch (error) {
      setGpsError(error instanceof Error ? error.message : "Falha ao baixar o mapa offline.");
    } finally {
      setGpsBusy(false);
    }
  };

  const removeMap = async (id: string) => {
    try {
      await deleteOfflineMap(id);
      setOfflineMaps(await listOfflineMaps());
    } catch (error) {
      setGpsError(error instanceof Error ? error.message : "Não foi possível excluir o mapa.");
    }
  };

  const renameVehicle = (typed: string) => {
    const upper = typed.toUpperCase().slice(0, VEHICLE_MAX);
    setVehicleText(upper);
    update({ vehicle: cleanVehicle(upper) });
  };

  const choosePhoto = async () => {
    startErrand();
    const picked = await pickPhoto();
    setPhotoFailed(picked === "failed");
    if (picked && picked !== "failed") update({ photo: picked.uri, photoOn: true });
  };

  // The drawing of each layout is sized from the card that holds it, so it never spills over the next card.
  const sketchW = gridW > 0 ? Math.max(0, Math.floor(gridW * 0.485) - 2 * s.px(7) - 4) : 0;

  const tabButton = (id: CustomizeTab, label: string, icon: "rectangle.grid.2x2" | "circle.lefthalf.filled" | "paintpalette" | "textformat" | "car" | "location.fill") => {
    const selected = tab === id;
    return (
      <Pressable
        key={id}
        accessibilityRole="button"
        accessibilityState={{ selected }}
        onPress={() => setTab(id)}
        style={{
          flex: 1,
          minWidth: 0,
          minHeight: s.tap(42),
          borderRadius: s.px(9),
          backgroundColor: selected ? colors.card : "transparent",
          borderWidth: selected ? 1 : 0,
          borderColor: selected ? colors.border : "transparent",
          alignItems: "center",
          justifyContent: "center",
          gap: s.px(2),
          paddingHorizontal: s.px(2),
        }}
      >
        <Icon name={icon} size={s.px(15)} color={selected ? colors.primary : colors.mutedForeground} />
        <Text numberOfLines={1} style={{ color: selected ? colors.foreground : colors.mutedForeground, fontSize: s.type(10, 8), fontWeight: selected ? "700" : "500" }}>{label}</Text>
      </Pressable>
    );
  };

  const sectionHeading = (title: string, subtitle: string) => (
    <View style={{ marginBottom: s.px(8) }}>
      <Text className="font-semibold text-foreground" style={{ fontSize: s.type(15, 10) }}>{title}</Text>
      <Text className="text-muted-foreground" style={{ fontSize: s.type(10, 8), marginTop: s.px(2) }}>{subtitle}</Text>
    </View>
  );

  const swatchOption = (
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
        minWidth: 0,
        minHeight: s.tap(48),
        paddingHorizontal: s.px(6),
        paddingVertical: s.px(5),
        borderRadius: s.px(9),
        borderWidth: selected ? 2 : 1,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.secondary : colors.background,
        flexDirection: "row",
        alignItems: "center",
        gap: s.px(5),
      }}
    >
      <View style={{ width: s.px(19), height: s.px(19), borderRadius: s.px(10), backgroundColor: swatch, borderWidth: 1, borderColor: colors.border }} />
      <Text className="text-foreground" numberOfLines={1} style={{ flex: 1, fontSize: s.type(10, 8) }}>{name}</Text>
      {selected ? <Icon name="checkmark.circle.fill" size={s.px(12)} color={colors.primary} /> : null}
    </Pressable>
  );

  return (
    <View style={{ flex: 1, minWidth: 0, minHeight: 0, backgroundColor: colors.background, borderLeftWidth: 1, borderLeftColor: colors.border, paddingHorizontal: s.px(10), paddingTop: s.px(8), paddingBottom: s.px(6) }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(6), paddingBottom: s.px(8) }}>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text className="font-semibold text-foreground" style={{ fontSize: s.type(19, 12) }}>Personalizar</Text>
          <Text className="text-muted-foreground" style={{ fontSize: s.type(10, 8), marginTop: 1 }}>Alterações aplicadas em tempo real</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Concluir personalização"
          onPress={onBack}
          style={{ minHeight: s.tap(38), paddingHorizontal: s.px(9), borderRadius: s.px(9), backgroundColor: colors.primary, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: s.px(4) }}
        >
          <Icon name="checkmark" size={s.px(14)} color={colors.primaryForeground} />
          <Text style={{ color: colors.primaryForeground, fontSize: s.type(11, 8), fontWeight: "700" }}>Concluir</Text>
        </Pressable>
      </View>

      <View style={{ flexDirection: "row", gap: s.px(3), padding: s.px(3), borderRadius: s.px(10), backgroundColor: colors.secondary, marginBottom: s.px(8) }}>
        {tabButton("layout", "Layouts", "rectangle.grid.2x2")}
        {tabButton("theme", "Temas", "circle.lefthalf.filled")}
        {tabButton("colors", "Cores", "paintpalette")}
        {tabButton("fonts", "Fontes", "textformat")}
        {tabButton("vehicle", "Veículo", "car")}
        {tabButton("gps", "GPS", "location.fill")}
      </View>

      <ScrollView
        key={tab}
        style={{ flex: 1, minHeight: 0 }}
        contentContainerStyle={{ paddingBottom: s.px(16), gap: s.px(9) }}
        showsVerticalScrollIndicator
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
        {tab === "layout" ? (
          <>
            {sectionHeading("Layout da tela inicial", "Escolha como os atalhos e o player ficam organizados.")}
            <View
              onLayout={(e) => setGridW(Math.round(e.nativeEvent.layout.width))}
              style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: s.px(8) }}
            >
              {LAYOUTS.map((item) => {
                const selected = value.layout === item.id;
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={"Usar layout " + item.name}
                    onPress={() => update({ layout: item.id as LayoutId })}
                    style={{ width: "48.5%", minWidth: 0, padding: s.px(7), borderRadius: s.px(10), backgroundColor: selected ? colors.secondary : colors.card, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.primary : colors.border, gap: s.px(5) }}
                  >
                    {sketchW > 0 ? <LayoutSketch layout={item.id} width={sketchW} selected={selected} /> : null}
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(4) }}>
                      <Text className={selected ? "font-semibold text-primary" : "font-medium text-foreground"} numberOfLines={1} style={{ flex: 1, fontSize: s.type(11, 8) }}>{item.name}</Text>
                      {selected ? <Icon name="checkmark.circle.fill" size={s.px(14)} color={colors.primary} /> : null}
                    </View>
                    <Text className="text-muted-foreground" numberOfLines={2} style={{ fontSize: s.type(9, 7), lineHeight: s.type(11, 8) }}>{item.note}</Text>
                  </Pressable>
                );
              })}
            </View>
          </>
        ) : null}

        {tab === "gps" ? (
          <>
            {sectionHeading("GPS e mapas offline", "Ative sua localização e salve uma área para usar o mapa sem internet.")}
            <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: s.px(10), padding: s.px(10), gap: s.px(7) }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8) }}>
                <View style={{ flex: 1 }}>
                  <Text className="font-semibold text-foreground" style={{ fontSize: s.type(12, 9) }}>Localização GPS</Text>
                  <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>{value.gpsEnabled ? "Ativa: o mapa acompanha o veículo." : "Desativada: o mapa aparece sem rastrear sua posição."}</Text>
                </View>
                <Pressable accessibilityRole="button" disabled={gpsBusy} onPress={() => value.gpsEnabled ? update({ gpsEnabled: false }) : void enableGps()} style={{ minHeight: s.tap(36), paddingHorizontal: s.px(12), borderRadius: s.px(8), justifyContent: "center", backgroundColor: value.gpsEnabled ? colors.primary : colors.secondary, opacity: gpsBusy ? 0.5 : 1 }}>
                  <Text style={{ color: value.gpsEnabled ? colors.primaryForeground : colors.foreground, fontSize: s.type(10, 8), fontWeight: "700" }}>{gpsBusy ? "Aguarde..." : value.gpsEnabled ? "Desativar" : "Ativar GPS"}</Text>
                </Pressable>
              </View>
            </View>

            <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: s.px(10), padding: s.px(10), gap: s.px(7) }}>
              <Text className="font-semibold text-foreground" style={{ fontSize: s.type(12, 9) }}>Mapas para uso offline</Text>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7), lineHeight: s.type(13, 9) }}>Baixe uma área próxima à sua localização atual antes de sair. O mapa salvo funciona sem internet. O tamanho varia conforme a região e os detalhes disponíveis.</Text>
              <Pressable accessibilityRole="button" disabled={!value.gpsEnabled || gpsBusy} onPress={() => void downloadMap()} style={{ minHeight: s.tap(42), paddingHorizontal: s.px(12), borderRadius: s.px(8), alignItems: "center", justifyContent: "center", backgroundColor: colors.primary, opacity: !value.gpsEnabled || gpsBusy ? 0.45 : 1 }}>
                <Text style={{ color: colors.primaryForeground, fontSize: s.type(10, 8), fontWeight: "700" }}>{gpsBusy ? "Processando..." : "Baixar mapa da região atual"}</Text>
              </Pressable>
              {gpsProgress > 0 && gpsProgress < 100 ? (
                <View style={{ height: s.px(6), borderRadius: s.px(4), overflow: "hidden", backgroundColor: colors.secondary }}>
                  <View style={{ width: gpsProgress + "%", height: "100%", backgroundColor: colors.primary }} />
                </View>
              ) : null}
              {gpsProgress === 100 ? <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>Download concluído.</Text> : null}
              {!value.gpsEnabled ? <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>Ative o GPS para identificar a região que será baixada.</Text> : null}
              <Text className="text-muted-foreground" style={{ fontSize: s.type(8, 7), lineHeight: s.type(11, 8) }}>Limites do provedor: até 3.000 tiles e 50 MB por área. A Nexor aplica um teto conservador de 2.000 tiles por instalação e limita a região e o zoom para reduzir o consumo.</Text>
            </View>

            {offlineMaps.length > 0 ? (
              <View style={{ gap: s.px(6) }}>
                <Text className="font-semibold text-foreground" style={{ fontSize: s.type(11, 8) }}>Mapas salvos</Text>
                {offlineMaps.map((map) => (
                  <View key={map.id} style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8), backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: s.px(8), padding: s.px(8) }}>
                    <View style={{ flex: 1 }}>
                      <Text className="text-foreground" style={{ fontSize: s.type(10, 8), fontWeight: "600" }}>Região offline</Text>
                      <Text className="text-muted-foreground" style={{ fontSize: s.type(8, 7) }}>{map.state === "complete" ? "Disponível sem internet" : map.progress > 0 ? "Download " + map.progress + "%" : "Download pendente ou em andamento"}</Text>
                    </View>
                    <Pressable accessibilityRole="button" onPress={() => void removeMap(map.id)} style={{ minHeight: s.tap(32), paddingHorizontal: s.px(9), justifyContent: "center", borderRadius: s.px(7), backgroundColor: colors.secondary }}>
                      <Text className="text-foreground" style={{ fontSize: s.type(9, 7) }}>Excluir</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            ) : null}
            {gpsError ? <Text style={{ color: colors.destructive, fontSize: s.type(9, 7), lineHeight: s.type(12, 8) }}>{gpsError}</Text> : null}
            <Text className="text-muted-foreground" style={{ fontSize: s.type(8, 7), lineHeight: s.type(11, 8) }}>O mapa offline fornece cartografia e sua posição GPS. Rotas curva a curva e instruções de voz não estão incluídas nesta versão.</Text>
          </>
        ) : null}

        {tab === "theme" ? (
          <>
            {sectionHeading("Tema visual", "Escolha o visual geral da tela inicial.")}
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: s.px(8) }}>
              {THEMES.map((item) => {
                const selected = value.theme === item.id;
                const itemColors = colorsOf(item, value.mode);
                return (
                  <Pressable
                    key={item.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={"Usar tema " + item.name}
                    onPress={() => update({ theme: item.id, photoOn: false })}
                    style={{ width: "31.5%", minWidth: 0, padding: s.px(6), borderRadius: s.px(9), backgroundColor: selected ? colors.secondary : colors.card, borderWidth: selected ? 2 : 1, borderColor: selected ? colors.primary : colors.border, gap: s.px(4) }}
                  >
                    <View style={{ height: s.px(58), borderRadius: s.px(7), overflow: "hidden", backgroundColor: itemColors.background, borderWidth: 1, borderColor: itemColors.border }}>
                      <View style={{ position: "absolute", left: 0, top: 0, width: "58%", height: "100%", backgroundColor: itemColors.secondary, opacity: 0.9 }} />
                      <View style={{ position: "absolute", left: s.px(7), top: s.px(7), width: "36%", height: s.px(5), borderRadius: s.px(3), backgroundColor: itemColors.mutedForeground }} />
                      <View style={{ position: "absolute", left: s.px(7), right: s.px(7), bottom: s.px(6), height: s.px(5), borderRadius: s.px(3), backgroundColor: itemColors.primary }} />
                    </View>
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 2 }}>
                      <Text className={selected ? "font-semibold text-primary" : "font-medium text-foreground"} numberOfLines={1} style={{ flex: 1, fontSize: s.type(10, 8) }}>{item.name}</Text>
                      {selected ? <Icon name="checkmark.circle.fill" size={s.px(12)} color={colors.primary} /> : null}
                    </View>
                  </Pressable>
                );
              })}
            </View>
            <View style={{ flexDirection: "row", alignItems: "center", flexWrap: "wrap", gap: s.px(7), paddingTop: s.px(4) }}>
              <Pressable onPress={() => void choosePhoto()} accessibilityRole="button" style={{ flexDirection: "row", alignItems: "center", gap: s.px(5), paddingHorizontal: s.px(10), minHeight: s.tap(34), borderRadius: s.px(8), backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.border }}>
                <Icon name="plus" size={s.px(14)} color={colors.foreground} />
                <Text className="text-foreground" style={{ fontSize: s.type(10, 8) }}>Adicionar minha foto</Text>
              </Pressable>
              {value.photo ? (
                <Pressable
                  onPress={() => update({ photoOn: !photoOn })}
                  accessibilityRole="button"
                  accessibilityState={{ selected: photoOn }}
                  style={{ paddingHorizontal: s.px(9), minHeight: s.tap(34), justifyContent: "center", borderRadius: s.px(8), backgroundColor: photoOn ? colors.primary : colors.secondary }}
                >
                  <Text style={{ fontSize: s.type(10, 8), color: photoOn ? colors.primaryForeground : colors.foreground }}>{photoOn ? "Foto ativa" : "Ativar minha foto"}</Text>
                </Pressable>
              ) : null}
              {photoFailed ? <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>Não foi possível carregar a foto.</Text> : null}
            </View>
          </>
        ) : null}

        {tab === "colors" ? (
          <>
            {sectionHeading("Cores dos botões", "Mude a cor de destaque dos botões e atalhos.")}
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: s.px(7) }}>
              {BUTTON_COLORS.map((choice) => swatchOption(
                choice.id,
                choice.name,
                choice.color ?? colorsOf(THEMES.find((item) => item.id === value.theme) ?? THEMES[0]!, value.mode).primary,
                value.buttonColor === choice.id,
                "Cor dos botões: " + choice.name,
                () => update({ buttonColor: choice.id }),
              ))}
            </View>
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: s.px(3) }} />
            {sectionHeading("Cores do papel de parede", "Ajuste a cor dos detalhes do fundo.")}
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: s.px(7) }}>
              {WALLPAPER_COLORS.map((choice) => swatchOption(
                choice.id,
                choice.name,
                wallpaperColorOf(value.theme, choice.id),
                value.wallpaperColor === choice.id,
                "Cor do papel de parede: " + choice.name,
                () => update({ wallpaperColor: choice.id }),
              ))}
            </View>

          </>
        ) : null}

        {tab === "fonts" ? (
          <>
            {sectionHeading("Fontes da Launcher", "Escolha uma tipografia que combine com o painel do seu veículo.")}
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: s.px(8) }}>
              {LAUNCHER_FONTS.map((font) => {
                const selected = value.fontFamily === font.id;
                return (
                  <Pressable
                    key={font.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={"Fonte " + font.name}
                    onPress={() => update({ fontFamily: font.id })}
                    style={{ width: "48.5%", minHeight: s.tap(66), padding: s.px(8), borderRadius: s.px(10), borderWidth: selected ? 2 : 1, borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.secondary : colors.card, justifyContent: "center", gap: s.px(3) }}
                  >
                    <Text numberOfLines={1} style={{ color: selected ? colors.primary : colors.foreground, fontFamily: font.family, fontSize: s.type(14, 10), fontWeight: "600" }}>{font.name}</Text>
                    <Text numberOfLines={1} style={{ color: colors.mutedForeground, fontSize: s.type(9, 7) }}>{font.note}</Text>
                    {selected ? <View style={{ position: "absolute", top: s.px(6), right: s.px(6) }}><Icon name="checkmark.circle.fill" size={s.px(13)} color={colors.primary} /></View> : null}
                  </Pressable>
                );
              })}
            </View>
            <View style={{ height: 1, backgroundColor: colors.border, marginVertical: s.px(3) }} />
            {sectionHeading("Tamanho dos textos", "Ajuste a leitura sem alterar a escala dos ícones.")}
            <View style={{ backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: s.px(10), padding: s.px(9), gap: s.px(8) }}>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                <View style={{ flex: 1 }}>
                  <Text className="font-medium text-foreground" style={{ fontSize: s.type(11, 8) }}>Escala da tipografia</Text>
                  <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>De 85% até 120%</Text>
                </View>
                <Text className="font-semibold text-primary" style={{ minWidth: s.px(46), textAlign: "right", fontSize: s.type(15, 10) }}>{Math.round(value.fontScale * 100)}%</Text>
              </View>
              <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: s.px(8) }}>
                <Pressable accessibilityRole="button" accessibilityLabel="Diminuir tamanho da fonte" disabled={value.fontScale <= 0.85} onPress={() => update({ fontScale: Math.max(0.85, Math.round((value.fontScale - 0.05) * 100) / 100) })} style={{ width: s.tap(38), height: s.tap(38), borderRadius: s.px(9), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary, opacity: value.fontScale <= 0.85 ? 0.4 : 1 }}>
                  <Icon name="minus" size={s.px(16)} color={colors.foreground} />
                </Pressable>
                <View style={{ flex: 1, height: s.px(5), borderRadius: s.px(4), backgroundColor: colors.secondary, overflow: "hidden" }}>
                  <View style={{ width: ((value.fontScale - 0.85) / 0.35) * 100 + "%", height: "100%", borderRadius: s.px(4), backgroundColor: colors.primary }} />
                </View>
                <Pressable accessibilityRole="button" accessibilityLabel="Aumentar tamanho da fonte" disabled={value.fontScale >= 1.2} onPress={() => update({ fontScale: Math.min(1.2, Math.round((value.fontScale + 0.05) * 100) / 100) })} style={{ width: s.tap(38), height: s.tap(38), borderRadius: s.px(9), alignItems: "center", justifyContent: "center", backgroundColor: colors.secondary, opacity: value.fontScale >= 1.2 ? 0.4 : 1 }}>
                  <Icon name="plus" size={s.px(16)} color={colors.foreground} />
                </Pressable>
              </View>
              <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(8, 7) }}>85% menor</Text>
                <Pressable accessibilityRole="button" onPress={() => update({ fontScale: 1 })}>
                  <Text className="text-primary font-medium" style={{ fontSize: s.type(9, 7) }}>Restaurar 100%</Text>
                </Pressable>
                <Text className="text-muted-foreground" style={{ fontSize: s.type(8, 7) }}>120% maior</Text>
              </View>
            </View>
            <View style={{ borderRadius: s.px(10), padding: s.px(9), backgroundColor: colors.secondary, gap: s.px(3) }}>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>PRÉVIA DA TIPOGRAFIA</Text>
              <Text style={{ color: colors.foreground, fontFamily: LAUNCHER_FONTS.find((font) => font.id === value.fontFamily)?.family ?? "Inter_400Regular", fontSize: s.type(20, 13) }}>19:06  •  Música</Text>
              <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7) }}>O tamanho e a fonte são aplicados na tela inicial.</Text>
            </View>
          </>
        ) : null}

        {tab === "vehicle" ? (
          <>
            {sectionHeading("Identidade do veículo", "Personalize a marca e o nome exibidos na Home.")}
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(11, 8) }}>Nome exibido</Text>
            <TextInput
              value={vehicleText}
              onChangeText={renameVehicle}
              placeholder="Ex.: LOGAN"
              placeholderTextColor={colors.mutedForeground}
              accessibilityLabel="Nome do veículo"
              autoCapitalize="characters"
              autoCorrect={false}
              maxLength={VEHICLE_MAX}
              returnKeyType="done"
              style={{ minHeight: s.tap(42), borderRadius: s.px(9), paddingHorizontal: s.px(10), color: colors.foreground, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, fontSize: s.type(15, 10) }}
            />
            {brand ? (
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: s.px(6) }}>
                {brand.models.map((model) => (
                  <Pill key={model} label={model} selected={value.vehicle === model} onPress={() => renameVehicle(model)} />
                ))}
              </View>
            ) : null}
            <Text className="font-semibold text-foreground" style={{ fontSize: s.type(11, 8), marginTop: s.px(3) }}>Montadora</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", rowGap: s.px(7) }}>
              {[...BRANDS, null].map((item) => {
                const selected = (item?.id ?? null) === value.brand;
                return (
                  <Pressable
                    key={item?.id ?? "nenhuma"}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={item?.name ?? "Sem logo"}
                    onPress={() => update({ brand: item?.id ?? null })}
                    style={{ width: "48.5%", minHeight: s.tap(58), padding: s.px(7), borderRadius: s.px(9), borderWidth: selected ? 2 : 1, borderColor: selected ? colors.primary : colors.border, backgroundColor: selected ? colors.secondary : colors.card, flexDirection: "row", alignItems: "center", gap: s.px(8) }}
                  >
                    {item ? (
                      <BrandLogo brand={item} size={s.type(28, 18)} color={selected ? colors.primary : colors.foreground} />
                    ) : (
                      <Icon name="xmark" android="close" size={s.type(23, 16)} color={colors.mutedForeground} />
                    )}
                    <Text className={selected ? "font-semibold text-primary" : "font-medium text-foreground"} numberOfLines={1} style={{ flex: 1, fontSize: s.type(11, 8) }}>{item?.name ?? "Sem logo"}</Text>
                    {selected ? <Icon name="checkmark.circle.fill" size={s.px(13)} color={colors.primary} /> : null}
                  </Pressable>
                );
              })}
            </View>
            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: s.px(4) }}>
              <TextButton
                label="Restaurar identidade"
                disabled={value.brand === DEFAULT_PERSONALIZATION.brand && value.vehicle === DEFAULT_PERSONALIZATION.vehicle}
                onPress={() => {
                  setVehicleText(DEFAULT_PERSONALIZATION.vehicle);
                  update({ brand: DEFAULT_PERSONALIZATION.brand, vehicle: DEFAULT_PERSONALIZATION.vehicle });
                }}
              />
            </View>
          </>
        ) : null}
      </ScrollView>

      <Text className="text-muted-foreground" style={{ fontSize: s.type(9, 7), textAlign: "center", paddingTop: s.px(5) }}>
        A tela inicial acompanha cada alteração automaticamente.
      </Text>
    </View>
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
        borderRadius: Math.min(s.px(20), width * 0.1),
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

      ) : layout === "gps" ? (
        <>
          <View className="flex-1 overflow-hidden" style={[card, { backgroundColor: "#17212a", padding: 6 * u, gap: 5 * u }]}>
            <View className="flex-row items-center justify-between">
              {line(42, 5, "#e8eef4")}
              {line(18, 5, "#7dc9a8")}
            </View>
            <View className="flex-1 flex-row" style={{ gap: 5 * u }}>
              <View className="flex-1 rounded-md" style={{ backgroundColor: "#263b43", overflow: "hidden", justifyContent: "center", alignItems: "center" }}>
                <View style={{ width: "70%", height: 2 * u, backgroundColor: "#a4c2b1", transform: [{ rotate: "-25deg" }] }} />
                <View style={{ position: "absolute", width: 7 * u, height: 7 * u, borderRadius: 5 * u, backgroundColor: "#e7f2ed" }} />
              </View>
              <View className="justify-around" style={{ width: 42 * u }}>
                {tile(0, 9)}
                {tile(1, 9)}
                {tile(2, 9)}
              </View>
            </View>
          </View>
          <View className="flex-row items-center justify-between">
            {line(42, 4, colors.mutedForeground)}
            {line(22, 4, colors.primary)}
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
