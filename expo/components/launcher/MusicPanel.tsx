import type { SFSymbol } from "expo-symbols";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BackHandler, FlatList, Pressable, ScrollView, Text, View } from "react-native";

import { groupAlbums, type MediaEntry, type Track, trackTitle } from "@/lib/media-files";
import type { Music } from "@/lib/use-music";
import { listFolder } from "@/lib/usb";

import { useScale } from "./scale";
import { Empty, Panel, Pill, RoundButton, Row, TextButton } from "./ui";

export type MusicTab = "pastas" | "albuns" | "musicas";
const TABS: { id: MusicTab; label: string }[] = [
  { id: "pastas", label: "Pastas" },
  { id: "albuns", label: "Álbuns" },
  { id: "musicas", label: "Músicas" },
];

type Item = { key: string; icon: SFSymbol; android?: string; title: string; subtitle?: string; active?: boolean; onPress: () => void };

/** The launcher's own player: the chosen folders as they are on the drive now, the albums and every track found. */
export function MusicPanel({
  music,
  initialTab,
  onBack,
  onSettings,
  onPlayer,
  embedded = false,
}: {
  music: Music;
  initialTab: MusicTab;
  onBack: () => void;
  onSettings: () => void;
  /** Opens the large player of the song that is playing. */
  onPlayer: () => void;
  embedded?: boolean;
}) {
  const s = useScale();
  const [tab, setTab] = useState<MusicTab>(initialTab);
  const [path, setPath] = useState<MediaEntry[]>([]);
  const [albumUri, setAlbumUri] = useState<string | null>(null);
  const [reload, setReload] = useState(0);

  const albums = useMemo(() => groupAlbums(music.tracks), [music.tracks]);
  const album = albums.find((item) => item.uri === albumUri);
  const folder = tab === "pastas" ? path[path.length - 1] : undefined;
  const playingUri = music.track?.uri;

  // Folders are read from the drive each time, so a swapped pendrive shows what it holds now.
  const listing = useMemo(() => {
    if (!folder) return { entries: music.roots, failed: false };
    try {
      return { entries: listFolder(folder.uri), failed: false };
    } catch {
      return { entries: [] as MediaEntry[], failed: true };
    }
  }, [folder, music.roots, reload]);

  const up = () => {
    if (tab === "pastas" && path.length > 0) {
      setPath((current) => current.slice(0, -1));
      return true;
    }
    if (tab === "albuns" && albumUri) {
      setAlbumUri(null);
      return true;
    }
    return false;
  };
  const back = () => {
    if (!up()) onBack();
  };

  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      back();
      return true;
    });
    return () => subscription.remove();
  });

  // Built again only when what is listed or what is playing changes, never on each second of the song.
  const playList = music.playList;
  const tracks = music.tracks;
  const items = useMemo((): Item[] => {
    const trackItems = (list: Track[], withFolder: boolean): Item[] =>
      list.map((track, at) => ({
        key: track.uri,
        icon: "music.note",
        title: trackTitle(track.name),
        subtitle: withFolder ? track.folderName : undefined,
        active: track.uri === playingUri,
        onPress: () => playList(list, at),
      }));

    if (tab === "pastas") {
      const files: Track[] = folder
        ? listing.entries.filter((entry) => !entry.folder).map((entry) => ({ uri: entry.uri, name: entry.name, folderUri: folder.uri, folderName: folder.name }))
        : [];
      return [
        ...listing.entries
          .filter((entry) => entry.folder)
          .map((entry): Item => ({ key: entry.uri, icon: "folder", title: entry.name, onPress: () => setPath((current) => [...current, entry]) })),
        ...trackItems(files, false),
      ];
    } else if (tab === "albuns") {
      return album
        ? trackItems(album.tracks, false)
        : albums.map((item): Item => ({
            key: item.uri,
            icon: "opticaldisc",
            android: "album",
            title: item.name,
            subtitle: item.tracks.length === 1 ? "1 música" : `${item.tracks.length} músicas`,
            active: item.tracks.some((track) => track.uri === playingUri),
            onPress: () => setAlbumUri(item.uri),
          }));
    }
    return trackItems(tracks, true);
  }, [tab, folder, listing, album, albums, tracks, playingUri, playList]);

  let empty = <Empty message="Nada aqui." />;
  if (!music.soundAvailable) {
    empty = <Empty message="Esta instalação é anterior ao player com som. Instale a versão nova da launcher para tocar músicas." />;
  } else if (music.roots.length === 0) {
    empty = music.storageAvailable ? (
      <Empty
        message="Escolha a pasta ou o pendrive onde estão suas músicas."
        action={<TextButton primary label="Escolher pasta ou pendrive" onPress={() => void music.addFolder()} />}
      />
    ) : (
      <Empty message="A escolha de pastas e do pendrive funciona na launcher instalada no Android." />
    );
  } else if (tab === "pastas" && listing.failed) {
    empty = (
      <Empty
        message="Não foi possível abrir esta pasta. Confira se o pendrive está conectado."
        action={<TextButton label="Tentar de novo" onPress={() => setReload((count) => count + 1)} />}
      />
    );
  } else if (tab === "pastas") {
    empty = <Empty message="Esta pasta não tem músicas nem subpastas." />;
  } else if (music.scanning !== null) {
    empty = <Empty message={`Lendo as pastas… ${music.scanning} músicas até agora`} />;
  } else {
    empty = (
      <Empty message="Nenhuma música encontrada nas pastas escolhidas." action={<TextButton label="Ler as pastas de novo" onPress={() => void music.rescan()} />} />
    );
  }

  const renderItem = useCallback(
    ({ item }: { item: Item }) => (
      <Row icon={item.icon} android={item.android} title={item.title} subtitle={item.subtitle} active={item.active} onPress={item.onPress} />
    ),
    [],
  );

  const footer = music.track ? (
    <View className="flex-row items-center border-hairline border-border bg-card" style={{ gap: s.px(20), borderRadius: s.px(32), padding: s.px(16), marginTop: s.px(12) }}>
      <Pressable
        className="flex-1 justify-center active:opacity-60"
        style={{ paddingLeft: s.px(12), minHeight: s.tap(64) }}
        accessibilityRole="button"
        accessibilityLabel={`Abrir o reprodutor: ${trackTitle(music.track.name)}`}
        onPress={onPlayer}
      >
        <Text className="font-semibold text-foreground" numberOfLines={1} style={{ fontSize: s.type(26, 14), lineHeight: s.type(26, 14) * 1.3 }}>
          {trackTitle(music.track.name)}
        </Text>
        <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(20, 12), lineHeight: s.type(20, 12) * 1.3 }}>
          {music.track.folderName}
        </Text>
      </Pressable>
      <RoundButton size={64} icon="backward.end.fill" label="Anterior" onPress={music.back} />
      <RoundButton size={64} selected icon={music.state.playing ? "pause.fill" : "play.fill"} label={music.state.playing ? "Pausar" : "Tocar"} onPress={() => music.toggle()} />
      <RoundButton size={64} icon="forward.end.fill" label="Próxima" onPress={music.skip} />
    </View>
  ) : undefined;

  if (embedded) {
    return (
      <View className="flex-1 bg-card border-hairline border-border" style={{ borderRadius: s.px(26), padding: s.px(16), minWidth: 0 }}>
        <View className="flex-row items-center justify-between" style={{ gap: s.px(8), marginBottom: s.px(4) }}>
          <View className="flex-1" style={{ gap: 2, minWidth: 0 }}>
            <Text className="font-bold text-foreground" numberOfLines={1} style={{ fontSize: s.type(25, 14) }}>BIBLIOTECA</Text>
            <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(15, 10) }}>
              {folder?.name ?? album?.name ?? "Explore suas músicas"}
            </Text>
          </View>
          {path.length > 0 ? <RoundButton size={48} icon="chevron.left" label="Voltar à pasta anterior" onPress={() => setPath((current) => current.slice(0, -1))} /> : null}
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: s.px(7), alignItems: "center", paddingVertical: s.px(8) }}>
          {TABS.map((item) => <Pill key={item.id} label={item.label} selected={tab === item.id} onPress={() => setTab(item.id)} />)}
        </ScrollView>
        <View className="flex-row items-center justify-between" style={{ paddingHorizontal: s.px(4), paddingBottom: s.px(6) }}>
          <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9) }}>{items.length} {items.length === 1 ? "item" : "itens"}</Text>
          <Text className="text-muted-foreground" style={{ fontSize: s.type(14, 9) }}>{tab.toUpperCase()}</Text>
        </View>
        <FlatList
          style={{ flex: 1 }}
          data={items}
          keyExtractor={(item) => item.key}
          ListEmptyComponent={<View style={{ paddingTop: s.px(28) }}>{empty}</View>}
          renderItem={renderItem}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews
        />
      </View>
    );
  }

  return (
    <Panel
      title={folder?.name ?? album?.name ?? "Música"}
      onBack={back}
      footer={footer}
      actions={
        <View className="flex-row items-center" style={{ gap: s.px(12) }}>
          {TABS.map((item) => (
            <Pill key={item.id} label={item.label} selected={tab === item.id} onPress={() => setTab(item.id)} />
          ))}
          <RoundButton icon="gearshape" label="Pastas de música" onPress={onSettings} />
        </View>
      }
    >
      <FlatList
        data={items}
        keyExtractor={(item) => item.key}
        ListEmptyComponent={<View style={{ paddingTop: s.px(60) }}>{empty}</View>}
        renderItem={renderItem}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        removeClippedSubviews
      />
    </Panel>
  );
}
