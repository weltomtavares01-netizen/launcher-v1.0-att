import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { setStatusBarHidden, StatusBar } from "expo-status-bar";
import { vars } from "nativewind";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, BackHandler, Platform, StyleSheet, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppsPanel } from "@/components/launcher/AppsPanel";
import { HomeClassic } from "@/components/launcher/HomeClassic";
import { HomeChevrolet } from "@/components/launcher/HomeChevrolet";
import { HomeMyLink } from "@/components/launcher/HomeMyLink";
import { HomeDash } from "@/components/launcher/HomeDash";
import { HomeConsole } from "@/components/launcher/HomeConsole";
import { HomeMinimal } from "@/components/launcher/HomeMinimal";
import { HomeVertex } from "@/components/launcher/HomeVertex";
import { MusicPanel, type MusicTab } from "@/components/launcher/MusicPanel";
import { NowPlayingPanel } from "@/components/launcher/NowPlayingPanel";
import { PersonalizationPanel } from "@/components/launcher/PersonalizationPanel";
import type { HomePreviewFrame } from "@/components/launcher/StaticHomePreview";
import { type Scale, ScaleContext } from "@/components/launcher/scale";
import { SettingsPanel } from "@/components/launcher/SettingsPanel";
import { SlotMenu } from "@/components/launcher/SlotMenu";
import { StartScreen } from "@/components/launcher/StartScreen";
import { WALLPAPERS, WALLPAPERS_LIGHT } from "@/components/launcher/wallpapers";
import { useNow } from "@/components/native/useNow";
import { useToast } from "@/components/ui/Toast";
import { appsSignature, restoreApps } from "@/lib/apps-cache";
import { leavingOnErrand, startErrand } from "@/lib/away";
import { tick } from "@/lib/haptics";
import {
  type InstalledApp,
  isDefaultLauncher,
  launcherAvailable,
  listApps,
  onAppsChanged,
  openApp,
  openNavigation,
  openSystemScreen,
  requestDefaultLauncher,
} from "@/lib/launcher";
import { brandOf, channels, colorsOf, DEFAULT_PERSONALIZATION, otherMode, type LayoutId, type Personalization, restorePersonalization, showsPhoto, themeOf, withAlpha } from "@/lib/personalization";
import { forgetPhoto } from "@/lib/photo";
import { addApp, assign, BUILTINS, DEFAULT_SLOTS, isFixed, keepOriginalLooks, matchApps, replaceApp, restoreSlots, type Slot, slotLabel } from "@/lib/shortcuts";
import { setThemeColors } from "@/lib/theme";
import { useMusic } from "@/lib/use-music";

const WEEKDAYS = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];
const MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const SLOTS_KEY = "rota-launcher/atalhos-2";
/** Saved before a replaced shortcut kept its own icon and name. */
const OLD_SLOTS_KEY = "rota-launcher/atalhos";
const LOOK_KEY = "rota-launcher/personalizacao";
const APPS_KEY = "rota-launcher/aplicativos";
const ANDROID_ONLY = "Funciona na launcher instalada no Android";

type PanelState =
  | { kind: "music"; tab: MusicTab }
  | { kind: "playing" }
  | { kind: "apps" }
  | { kind: "pick"; slot: number }
  | { kind: "settings"; from: PanelState | null }
  | { kind: "personalize"; from: PanelState; section: "home" | "vehicle" };

export default function Painel() {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const now = useNow("minute");
  const music = useMusic((message) => toast.show({ message }));
  // USB scan counts and cover metadata can update the music store without changing
  // anything displayed on HOME. Keep HOME's props stable for those unrelated updates.
  const homeMusic = useMemo(
    () => music,
    [music.state, music.volume, music.track, music.tracks],
  );

  const [panel, setPanel] = useState<PanelState | null>(null);
  const [menu, setMenu] = useState<number | null>(null);
  const [slots, setSlots] = useState<Slot[]>(DEFAULT_SLOTS);
  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [appsLoading, setAppsLoading] = useState(launcherAvailable);
  const [isDefault, setIsDefault] = useState(false);

  useEffect(() => {
    (async () => {
      const raw = await AsyncStorage.getItem(SLOTS_KEY);
      if (raw) return setSlots(restoreSlots(JSON.parse(raw)));
      const old = await AsyncStorage.getItem(OLD_SLOTS_KEY);
      if (!old) return;
      const kept = keepOriginalLooks(restoreSlots(JSON.parse(old)));
      setSlots(kept);
      await AsyncStorage.setItem(SLOTS_KEY, JSON.stringify(kept));
    })().catch(() => {});
  }, []);

  const [look, setLook] = useState<Personalization>(DEFAULT_PERSONALIZATION);
  const theme = themeOf(look.theme);
  const light = look.mode === "claro";
  // The theme's colors by night or by day; the same object while the theme and the mode stay.
  const colors = colorsOf(theme, look.mode);
  // The opening covers the panel until the saved mark, name and theme are known, then shows them and lifts.
  const [lookReady, setLookReady] = useState(false);
  // It plays when the launcher starts and each time it comes back to the front, HOME above all: `awake` is false
  // while the launcher is behind another app, so the dark ground is already there when it returns.
  const [opening, setOpening] = useState<{ run: number; awake: boolean } | null>({ run: 0, awake: true });
  // Do not keep the home view tree and its images resident while another app is in front.
  const [isForeground, setIsForeground] = useState(AppState.currentState !== "background");
  // The first opening has lifted: what waited for it (reading the installed apps) can start.
  const [started, setStarted] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(LOOK_KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = restorePersonalization(JSON.parse(raw));
        setThemeColors(colorsOf(themeOf(saved.theme), saved.mode));
        setLook(saved);
      })
      .catch(() => {})
      .finally(() => setLookReady(true));
  }, []);

  // Icons and other colors read in code follow the same theme as the style sheet's variables below.
  useEffect(() => {
    setThemeColors(colors);
  }, [colors]);

  const saveLook = useCallback((next: Personalization) => {
    // A photo that was replaced or removed leaves the device's storage with the choice.
    if (look.photo && look.photo !== next.photo) forgetPhoto(look.photo);
    // Handed over together with the choice, so the whole screen changes in one drawing, not two.
    setThemeColors(colorsOf(themeOf(next.theme), next.mode));
    setLook(next);
    AsyncStorage.setItem(LOOK_KEY, JSON.stringify(next)).catch(() => {});
  }, [look.photo]);

  const backFromPersonalization = useCallback(() => {
    setPanel((current) => current?.kind === "personalize" ? current.from : null);
  }, []);

  const themeVars = useMemo(
    () =>
      vars({
        "--background": channels(colors.background),
        "--foreground": channels(colors.foreground),
        "--card": channels(colors.card),
        "--card-foreground": channels(colors.cardForeground),
        "--primary": channels(colors.primary),
        "--primary-foreground": channels(colors.primaryForeground),
        "--secondary": channels(colors.secondary),
        "--secondary-foreground": channels(colors.secondaryForeground),
        "--muted": channels(colors.muted),
        "--muted-foreground": channels(colors.mutedForeground),
        "--destructive": channels(colors.destructive),
        "--destructive-foreground": channels(colors.destructiveForeground),
        "--border": channels(colors.border),
        "--input": channels(colors.input),
      }),
    [colors],
  );
  // The owner's photo, while switched on, takes the place of the theme's wallpaper.
  const photo = showsPhoto(look) ? look.photo : null;
  // The same source from one render to the next, so the picture is not handed to the image view again each minute.
  const wallpaper = useMemo(() => (photo ? { uri: photo } : (light ? WALLPAPERS_LIGHT : WALLPAPERS)[theme.id]), [photo, theme.id, light]);
  // Over a wallpaper the player card lets it show through. The same object while the theme stays, so the home
  // screen is not drawn again for it.
  const cardStyle = useMemo(() => (wallpaper ? { backgroundColor: withAlpha(colors.card, light ? 0.92 : 0.78) } : undefined), [Boolean(wallpaper), colors, light]);

  const saveSlots = (next: Slot[]) => {
    setSlots(next);
    AsyncStorage.setItem(SLOTS_KEY, JSON.stringify(next)).catch(() => {});
  };

  // Reading every installed app is heavy on the head unit: Android draws and saves each icon again. The home screen
  // starts from the list kept from the last read, and Android is asked only once the opening has lifted, when it says
  // an app was installed or removed, and after a long while away. The screen only changes when the list did.
  const appsRead = useRef({ at: 0, signature: "" });
  const refreshApps = (olderThan: number) => {
    if (Date.now() - appsRead.current.at < olderThan) return;
    appsRead.current.at = Date.now();
    listApps()
      .then((list) => {
        const signature = appsSignature(list);
        if (signature === appsRead.current.signature) return;
        appsRead.current.signature = signature;
        setApps(list);
        AsyncStorage.setItem(APPS_KEY, JSON.stringify(list)).catch(() => {});
      })
      .catch(() => {})
      .finally(() => setAppsLoading(false));
  };
  useEffect(() => {
    if (!launcherAvailable) return;
    AsyncStorage.getItem(APPS_KEY)
      .then((raw) => {
        const kept = raw ? restoreApps(JSON.parse(raw)) : [];
        // A read that already answered wins over what was kept.
        if (kept.length === 0 || appsRead.current.signature) return;
        appsRead.current.signature = appsSignature(kept);
        setApps(kept);
        setAppsLoading(false);
      })
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!started) return;
    // Let HOME complete its first draw before asking Android to enumerate installed app icons.
    const refreshTimer = setTimeout(() => refreshApps(0), 650);
    const stopListening = onAppsChanged(() => refreshApps(0));
    return () => {
      clearTimeout(refreshTimer);
      stopListening();
    };
  }, [started]);
  useEffect(() => {
    isDefaultLauncher().then(setIsDefault);
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") setIsForeground(false);
      if (state === "background" && Platform.OS !== "web") {
        // System pickers keep their panel state; opening another app closes panels and releases their views.
        if (leavingOnErrand()) return;
        setMenu(null);
        setPanel(null);
        setOpening((current) => ({ run: (current?.run ?? 0) + 1, awake: false }));
        return;
      }
      if (state !== "active") return;
      setIsForeground(true);
      setOpening((current) => (current ? { ...current, awake: true } : current));
      // Full screen again: Android can bring its top bar back while another app is in front.
      setStatusBarHidden(true, "none");
      refreshApps(600_000);
      isDefaultLauncher().then(setIsDefault);
    });
    return () => subscription.remove();
  }, []);
  const listOpen = panel?.kind === "apps" || panel?.kind === "pick";
  useEffect(() => {
    if (listOpen) refreshApps(120_000);
  }, [listOpen]);

  // A home screen has nowhere to go back to: the back button closes what is open and otherwise stays here.
  useEffect(() => {
    const subscription = BackHandler.addEventListener("hardwareBackPress", () => {
      setMenu(null);
      setPanel((open) => (open?.kind === "settings" || open?.kind === "personalize" ? open.from : null));
      return true;
    });
    return () => subscription.remove();
  }, []);

  const appsByPackage = useMemo(() => new Map(apps.map((app) => [app.packageName, app])), [apps]);

  const launch = (packageName: string, label: string) => {
    if (!launcherAvailable) toast.show({ message: ANDROID_ONLY });
    else if (!openApp(packageName)) toast.show({ message: `Não foi possível abrir ${label}` });
  };

  const system = async (action: string) => {
    startErrand();
    if (!(await openSystemScreen(action))) toast.show({ message: launcherAvailable ? "O Android não abriu essa tela" : ANDROID_ONLY });
  };

  const openSlot = async (slot: Slot, index: number) => {
    tick();
    if (slot.kind === "empty") return setPanel({ kind: "pick", slot: index });
    if (slot.kind === "app") return launch(slot.packageName, slot.label);
    // A shortcut whose app was replaced keeps its look and opens the chosen app.
    if (slot.target) return launch(slot.target.packageName, slot.target.label);
    if (slot.id === "music") return setPanel({ kind: "music", tab: "musicas" });
    if (slot.id === "settings") return setPanel({ kind: "settings", from: null });
    if (slot.id === "apps") return setPanel({ kind: "apps" });
    if (slot.id === "bluetooth") return system("android.settings.BLUETOOTH_SETTINGS");
    const { label, find } = BUILTINS[slot.id];
    if (find) {
      // These open the one installed app that carries the name; with none or several, the owner chooses which.
      const found = matchApps(apps, find);
      if (found.length === 1) return launch(found[0]!.packageName, found[0]!.label);
      if (slot.id === "folders") return setPanel({ kind: "music", tab: "pastas" });
      if (!launcherAvailable) return toast.show({ message: ANDROID_ONLY });
      toast.show({ message: found.length === 0 ? `Nenhum aplicativo de ${label} encontrado: escolha qual abrir` : `Há mais de um aplicativo de ${label}: escolha qual abrir` });
      return setPanel({ kind: "pick", slot: index });
    }
    if (!(await openNavigation())) {
      toast.show({ message: launcherAvailable ? "Nenhum app de navegação encontrado: segure o atalho para escolher um" : ANDROID_ONLY });
    }
  };

  const choose = (index: number, slot: Slot) => {
    const next = slot.kind === "app" ? replaceApp(slots, index, slot) : assign(slots, index, slot);
    if (!next) {
      toast.show({ message: "O atalho Aplicativos é fixo e não pode ser substituído" });
      return;
    }
    const before = slots;
    saveSlots(next);
    setPanel(null);
    const placed = next[index]!;
    toast.show({
      message:
        placed.kind === "empty"
          ? "Atalho esvaziado"
          : placed.kind === "builtin" && placed.target
            ? `${slotLabel(placed)} agora abre ${placed.target.label}`
            : `Atalho agora abre ${slotLabel(placed)}`,
      action: { label: "Desfazer", onPress: () => saveSlots(before) },
    });
  };

  const holdSlot = (slot: Slot, index: number) => {
    tick();
    if (isFixed(index)) toast.show({ message: "O atalho Aplicativos é fixo e não pode ser substituído" });
    else if (slot.kind === "empty") setPanel({ kind: "pick", slot: index });
    else setMenu(index);
  };

  // The shortcuts keep the same two functions for good, which always run the newest rules.
  const slotActions = useRef({ open: openSlot, hold: holdSlot });
  slotActions.current = { open: openSlot, hold: holdSlot };
  const onOpenSlot = useCallback((slot: Slot, index: number) => void slotActions.current.open(slot, index), []);
  const onHoldSlot = useCallback((slot: Slot, index: number) => slotActions.current.hold(slot, index), []);

  const addToHome = (app: InstalledApp) => {
    tick();
    const result = addApp(slots, app);
    if (!result) {
      toast.show({ message: "Tela inicial cheia: segure um atalho para trocar" });
    } else if (!result.added) {
      toast.show({ message: `${app.label} já está na tela inicial` });
    } else {
      const before = slots;
      saveSlots(result.slots);
      toast.show({ message: `${app.label} colocado na tela inicial`, action: { label: "Desfazer", onPress: () => saveSlots(before) } });
    }
  };

  const setDefault = async () => {
    startErrand();
    await requestDefaultLauncher().catch(() => {});
    const done = await isDefaultLauncher();
    setIsDefault(done);
    // Where the system shows no prompt of its own, its settings screen makes the same choice.
    if (!done) await system("android.settings.HOME_SETTINGS");
  };

  const play = () => {
    tick();
    if (!music.soundAvailable) toast.show({ message: "Instale a versão nova da launcher para ter som" });
    else if (!music.toggle()) setPanel({ kind: "music", tab: "pastas" });
  };
  // The home screen keeps the same functions for good, which always run the newest rules.
  // O widget sempre abre primeiro o reprodutor, mesmo sem faixa selecionada.
  // A biblioteca de pastas e músicas fica no botão próprio dentro do player.
  const openPlayer = () => setPanel({ kind: "playing" });
  const toggleMode = () => saveLook({ ...look, mode: otherMode(look.mode) });
  const homeActions = useRef({ play, setDefault, openPlayer, toggleMode });
  homeActions.current = { play, setDefault, openPlayer, toggleMode };
  const onToggleMode = useCallback(() => homeActions.current.toggleMode(), []);
  const onPlay = useCallback(() => homeActions.current.play(), []);
  const onSetDefault = useCallback(() => void homeActions.current.setDefault(), []);
  const onPlayer = useCallback(() => homeActions.current.openPlayer(), []);

  // The screen is always laid out sideways: when the system has not turned it yet, the whole panel is turned instead.
  const turned = window.width < window.height;
  const W = turned ? window.height : window.width;
  const H = turned ? window.width : window.height;
  const pad = turned
    ? { left: insets.top, right: insets.bottom, top: insets.right, bottom: insets.left }
    : { left: insets.left, right: insets.right, top: insets.top, bottom: insets.bottom };

  // Sizes are drawn for the 1280 × 720 head unit and follow the height of the screen in use.
  // The same object while the screen keeps its size, so parts that read it are not drawn again for nothing.
  const u = (H - pad.top - pad.bottom) / 720;
  const sideInset = Math.max(pad.left, pad.right);
  const scale: Scale = useMemo(() => {
    const px = (n: number) => Math.round(n * u);
    return { px, type: (n: number, min: number) => Math.max(min, px(n)), tap: (n: number) => Math.max(44, px(n)), side: sideInset + px(64), top: pad.top, bottom: pad.bottom };
  }, [u, sideInset, pad.top, pad.bottom]);
  const { px, side } = scale;
  const topPad = px(36);
  const previewFrame = useMemo<HomePreviewFrame>(() => ({
    width: W,
    height: H,
    style: {
      position: "absolute",
      width: W,
      height: H,
      left: (window.width - W) / 2,
      top: (window.height - H) / 2,
      transform: [{ rotate: turned ? "90deg" : "0deg" }],
      paddingLeft: side,
      paddingRight: side,
      paddingTop: pad.top + topPad,
      paddingBottom: pad.bottom + px(16),
    },
  }), [W, H, window.width, window.height, turned, side, pad.top, pad.bottom, topPad, px]);
  const homeForLayout = (layout: LayoutId) => layout === "mylink" ? HomeMyLink : layout === "chevrolet" ? HomeChevrolet : layout === "vertice" ? HomeVertex : layout === "console" ? HomeConsole : layout === "painel" ? HomeDash : layout === "minimo" ? HomeMinimal : HomeClassic;
  const Home = homeForLayout(look.layout);
  // The home screen is drawn under the opening, a moment after the mark has lit up, so it is already there when
  // the opening lifts instead of starting to be drawn then.
  const openingShown = opening ? lookReady && opening.awake : false;
  const openingRun = opening?.run;
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    if (!openingShown) return setWarm(false);
    const timer = setTimeout(() => setWarm(true), 400);
    return () => clearTimeout(timer);
  }, [openingShown, openingRun]);
  // Behind another app the home screen and its pictures are let go. Under a panel it stays as it is, only not
  // drawn, so closing the panel shows it at once; under Personalização it is let go too, since every choice made
  // there would draw it again unseen.
  const homeVisible = isForeground && (!opening || warm) && panel?.kind !== "personalize";
  const homeHidden = panel !== null;
  // The wallpaper of the other mode is opened once the home screen has been showing for a moment.
  const homeShowing = homeVisible && !opening;
  const [spare, setSpare] = useState(false);
  useEffect(() => {
    if (!homeShowing) return setSpare(false);
    const timer = setTimeout(() => setSpare(true), 1500);
    return () => clearTimeout(timer);
  }, [homeShowing]);
  // A cover that cannot be opened gives way to the note.
  const [brokenCover, setBrokenCover] = useState<string | null>(null);
  const art = music.cover && music.cover !== brokenCover ? music.cover : null;



  const held = menu !== null ? slots[menu]! : null;
  const heldTarget = held?.kind === "builtin" ? held.target : undefined;
  const original = menu !== null ? DEFAULT_SLOTS[menu]! : null;
  const heldIsOriginal = held?.kind === "builtin" && original?.kind === "builtin" && held.id === original.id;

  return (
    <ScaleContext.Provider value={scale}>
    <View className="flex-1" style={themeVars}>
    <View className="flex-1 bg-background">
      <StatusBar hidden />
      <View
        style={{
          position: "absolute",
          width: W,
          height: H,
          left: (window.width - W) / 2,
          top: (window.height - H) / 2,
          transform: [{ rotate: turned ? "90deg" : "0deg" }],
          paddingLeft: side,
          paddingRight: side,
          paddingTop: pad.top + topPad,
          paddingBottom: pad.bottom + px(16),
        }}
      >
        {/* Stretched to the panel, never cropped: the whole wallpaper shows on the 16:9 head unit and on wider phones alike.
            A photo comes in any shape, so it fills the panel and loses its edges instead of being distorted. */}
        <View style={[StyleSheet.absoluteFill, { display: homeHidden ? "none" : "flex" }]} pointerEvents="none">
        {homeVisible && photo ? <Image source={wallpaper} contentFit="cover" cachePolicy="memory-disk" transition={0} style={StyleSheet.absoluteFill} accessible={false} /> : undefined}
        {/* Both pictures of the theme, by night and by day, each in its own view: the mode button only shows the
            other one, already opened, instead of opening it while the colors have changed and the old picture
            still shows. The one not in use comes a moment after the home screen, so the start does not wait for it. */}
        {homeVisible && !photo && wallpaper ? (
          <>
            {(!light || spare) && WALLPAPERS[theme.id] ? (
              <Image key="escuro" source={WALLPAPERS[theme.id]} contentFit="fill" style={[StyleSheet.absoluteFill, { opacity: light ? 0 : 1 }]} cachePolicy="memory-disk" transition={0} accessible={false} />
            ) : undefined}
            {(light || spare) && WALLPAPERS_LIGHT[theme.id] ? (
              <Image key="claro" source={WALLPAPERS_LIGHT[theme.id]} contentFit="fill" style={[StyleSheet.absoluteFill, { opacity: light ? 1 : 0 }]} cachePolicy="memory-disk" transition={0} accessible={false} />
            ) : undefined}
          </>
        ) : undefined}
        {/* Dims the wallpaper so the clock, the date and the labels stay readable at a glance; a photo can be bright, so it is dimmed more. */}
        {homeVisible && wallpaper ? <View style={[StyleSheet.absoluteFill, { backgroundColor: photo ? withAlpha(colors.background, 0.6) : light ? withAlpha("#111820", 0.18) : withAlpha(colors.background, 0.2) }]} /> : undefined}
        </View>
        {homeVisible ? (
          <Home
            hidden={homeHidden}
            width={W}
            time={`${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`}
            date={`${WEEKDAYS[now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}`}
            brand={brandOf(look.brand)}
            vehicle={look.vehicle}
            music={homeMusic}
            art={art}
            onBrokenCover={setBrokenCover}
            slots={slots}
            apps={appsByPackage}
            cardStyle={cardStyle}
            light={light}
            onToggleMode={onToggleMode}
            offerDefault={launcherAvailable && !isDefault}
            onSetDefault={onSetDefault}
            onPlay={onPlay}
            onPlayer={onPlayer}
            onOpenSlot={onOpenSlot}
            onHoldSlot={onHoldSlot}
          />
        ) : null}

        {menu !== null && held && !panel ? (
          <SlotMenu
            title={slotLabel(held)}
            note={
              heldTarget
                ? `Abre ${heldTarget.label}. O ícone e o nome do atalho continuam os mesmos.`
                : held.kind === "builtin" && held.id === "music"
                  ? "Abre o player da launcher. Você pode escolher outro aplicativo de música para este atalho."
                  : held.kind === "builtin" && held.id === "video"
                    ? "Abre o aplicativo de vídeo do aparelho. Você pode escolher qual aplicativo este atalho abre."
                    : undefined
            }
            onClose={() => setMenu(null)}
            items={[
              {
                label: "Substituir aplicativo",
                primary: true,
                onPress: () => {
                  setPanel({ kind: "pick", slot: menu });
                  setMenu(null);
                },
              },
              ...(held.kind === "builtin" && heldTarget
                ? [
                    {
                      label: "Voltar ao aplicativo padrão",
                      onPress: () => {
                        choose(menu, { kind: "builtin", id: held.id });
                        setMenu(null);
                      },
                    },
                  ]
                : []),
              ...(heldIsOriginal || original!.kind === "empty"
                ? []
                : [
                    {
                      label: `Voltar para ${slotLabel(original!)}`,
                      onPress: () => {
                        choose(menu, original!);
                        setMenu(null);
                      },
                    },
                  ]),
            ]}
          />
        ) : undefined}
        {panel?.kind === "music" ? (
          <MusicPanel
            music={music}
            initialTab={panel.tab}
            onBack={() => setPanel(null)}
            onSettings={() => setPanel({ kind: "settings", from: panel })}
            onPlayer={() => setPanel({ kind: "playing" })}
          />
        ) : undefined}
        {panel?.kind === "playing" ? (
          <NowPlayingPanel music={music} onBack={() => setPanel(null)} />
        ) : undefined}
        {panel?.kind === "apps" || panel?.kind === "pick" ? (
          <AppsPanel
            mode={panel.kind === "pick" ? { kind: "pick", slot: panel.slot } : { kind: "drawer" }}
            apps={apps}
            loading={appsLoading}
            onBack={() => setPanel(null)}
            onOpen={(app) => launch(app.packageName, app.label)}
            onAdd={addToHome}
            onChoose={(slot) => panel.kind === "pick" && choose(panel.slot, slot)}
            onSettings={() => setPanel({ kind: "settings", from: panel })}
          />
        ) : undefined}
        {panel?.kind === "settings" ? (
          <SettingsPanel
            music={music}
            isDefault={isDefault}
            onBack={backFromPersonalization}
            onSetDefault={() => void setDefault()}
            onSystem={(action) => void system(action)}
            onPersonalizeHome={() => setPanel({ kind: "personalize", from: panel, section: "home" })}
            onPersonalizeVehicle={() => setPanel({ kind: "personalize", from: panel, section: "vehicle" })}
            onResetShortcuts={() => {
              const before = slots;
              saveSlots(DEFAULT_SLOTS);
              toast.show({ message: "Atalhos restaurados", action: { label: "Desfazer", onPress: () => saveSlots(before) } });
            }}
          />
        ) : undefined}
        {panel?.kind === "personalize" ? (
          <PersonalizationPanel
            section={panel.section}
            value={look}
            onChange={saveLook}
            onBack={() => setPanel(panel.from)}
            previewFrame={previewFrame}
            previewOverlayColor={wallpaper ? (photo ? withAlpha(colors.background, 0.6) : light ? withAlpha("#111820", 0.18) : withAlpha(colors.background, 0.2)) : undefined}
            slots={slots}
            apps={appsByPackage}
            light={light}
            cardStyle={cardStyle}
            offerDefault={launcherAvailable && !isDefault}
          />
        ) : undefined}
        {opening ? (
          <StartScreen
            key={opening.run}
            brand={brandOf(look.brand)}
            vehicle={look.vehicle}
            colors={colors}
            ready={lookReady && opening.awake}
            onDone={() => {
              setOpening(null);
              setStarted(true);
            }}
          />
        ) : undefined}
      </View>
    </View>
    </View>
    </ScaleContext.Provider>
  );
}
