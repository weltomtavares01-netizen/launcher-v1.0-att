import { Image } from "expo-image";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { useMemo, useState } from "react";

import { type InstalledApp, launcherAvailable } from "@/lib/launcher";
import { BUILTINS, CHOOSABLE_IDS, type Slot } from "@/lib/shortcuts";
import { useThemeColors } from "@/lib/theme";

import { useScale } from "./scale";
import { Empty, Icon, Panel, Pill, RoundButton, SectionTitle } from "./ui";

const COLUMNS = 5;

export type AppsMode = { kind: "drawer" } | { kind: "pick"; slot: number };

/** Every installed app. As the drawer it opens them and adds them to the home screen; as a picker it fills one place. */
export function AppsPanel({
  mode,
  apps,
  loading,
  onBack,
  onOpen,
  onAdd,
  onChoose,
  onSettings,
}: {
  mode: AppsMode;
  apps: InstalledApp[];
  loading: boolean;
  onBack: () => void;
  onOpen: (app: InstalledApp) => void;
  onAdd: (app: InstalledApp) => void;
  onChoose: (slot: Slot) => void;
  onSettings: () => void;
}) {
  const s = useScale();
  const colors = useThemeColors();
  const [search, setSearch] = useState("");
  const filteredApps = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    return [...apps]
      .filter((app) => !term || app.label.toLocaleLowerCase().includes(term) || app.packageName.toLocaleLowerCase().includes(term))
      .sort((a, b) => a.label.localeCompare(b.label, "pt-BR", { sensitivity: "base" }));
  }, [apps, search]);
  const picking = mode.kind === "pick";
  const drawer = mode.kind === "drawer";
  const icon = s.tap(76);
  const label = s.type(18, 11);

  const header = (
    <View>
      {picking ? (
        <>
          <SectionTitle>Funções da launcher</SectionTitle>
          <View className="flex-row flex-wrap" style={{ gap: s.px(16), marginTop: s.px(8) }}>
            {CHOOSABLE_IDS.map((id) => (
              <Pill key={id} label={BUILTINS[id].label} onPress={() => onChoose({ kind: "builtin", id })} />
            ))}
            <Pill label="Deixar vazio" onPress={() => onChoose({ kind: "empty" })} />
          </View>
          <SectionTitle>Aplicativos instalados</SectionTitle>
        </>
      ) : (
        <Text className="text-muted-foreground" style={{ fontSize: s.type(22, 12), marginBottom: s.px(12) }}>
          Toque para abrir. Segure para colocar na tela inicial.
        </Text>
      )}
    </View>
  );

  const empty = !launcherAvailable ? (
    <Empty message="A lista de aplicativos aparece na launcher instalada no Android." />
  ) : loading ? (
    <Empty message="Lendo os aplicativos instalados…" />
  ) : (
    <Empty message="Nenhum aplicativo encontrado." />
  );

  return (
    <Panel
      title={picking ? `Substituir aplicativo do atalho ${mode.slot + 1}` : "Aplicativos"}
      onBack={onBack}
      actions={
        drawer ? (
          <RoundButton icon="gearshape" label="Ajustes" onPress={onSettings} />
        ) : undefined
      }
    >
      <FlatList
        data={filteredApps}
        numColumns={COLUMNS}
        keyExtractor={(app) => app.packageName}
        ListHeaderComponent={<View>{header}<TextInput value={search} onChangeText={setSearch} placeholder="Buscar aplicativo ou pacote..." placeholderTextColor={colors.mutedForeground} autoCapitalize="none" autoCorrect={false} style={{ minHeight: s.tap(42), marginTop: s.px(10), marginBottom: s.px(8), paddingHorizontal: s.px(12), borderRadius: s.px(9), borderWidth: 1, borderColor: colors.border, color: colors.foreground, backgroundColor: colors.card, fontSize: s.type(14, 10) }} /></View>}
        ListEmptyComponent={<View style={{ paddingTop: s.px(60) }}>{search.trim() ? <Empty message="Nenhum aplicativo corresponde à busca." /> : empty}</View>}
        contentContainerStyle={{ paddingBottom: s.px(24) }}
        initialNumToRender={18}
        maxToRenderPerBatch={12}
        windowSize={5}
        removeClippedSubviews
        renderItem={({ item }) => (
          <Pressable
            className="items-center active:opacity-60"
            style={{ width: `${100 / COLUMNS}%`, paddingHorizontal: s.px(4), paddingVertical: s.px(12), minHeight: s.tap(116), justifyContent: "flex-start" }}
            accessibilityRole="button"
            accessibilityLabel={item.label}
            accessibilityHint={picking ? "Coloca neste atalho" : "Abre. Segure para colocar na tela inicial"}
            onPress={() => (picking ? onChoose({ kind: "app", packageName: item.packageName, label: item.label }) : onOpen(item))}
            onLongPress={drawer ? () => onAdd(item) : undefined}
          >
            {item.icon ? (
              <Image source={{ uri: item.icon }} recyclingKey={item.packageName} contentFit="contain" style={{ width: icon, height: icon }} />
            ) : (
              <View className="items-center justify-center bg-secondary" style={{ width: icon, height: icon, borderRadius: icon * 0.24 }}>
                <Icon name="square.grid.2x2" size={icon * 0.45} color={colors.foreground} />
              </View>
            )}
            <Text className="text-center text-foreground" numberOfLines={1} style={{ fontSize: label, lineHeight: label * 1.3, marginTop: s.px(8), width: "90%" }}>
              {item.label}
            </Text>
          </Pressable>
        )}
      />
    </Panel>
  );
}
