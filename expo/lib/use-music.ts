// The launcher's own music player: the chosen folders, the library found in them, the queue and the sound itself.
// It lives outside the screens, one for the whole app: there is a single sound player, and what is playing
// stays as it is while panels open and close or the launcher leaves the front and comes back.
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { AudioPlayer, AudioStatus } from "expo-audio";
import { useEffect, useMemo, useSyncExternalStore } from "react";
import { AppState } from "react-native";

import { getAudioModule, soundAvailable } from "./audio";
import { startErrand } from "./away";
import { type MediaEntry, packIndex, type Track, trackTitle, unpackIndex } from "./media-files";
import {
  cycleRepeat,
  currentTrack,
  initialPlayer,
  next,
  type PlayerState,
  previous,
  type Repeat,
  startQueue,
  stepVolume,
  toggleShuffle,
  VOLUME_MAX,
} from "./player-queue";
import { onSystemVolume, readSystemVolume, setSystemVolume, stepSystemVolume, systemVolumeAvailable } from "./volume";
import { findCover, pickRoot, scanTracks, storageAvailable, TRACK_LIMIT } from "./usb";

const SETTINGS_KEY = "rota-launcher/musica";
const INDEX_KEY = "rota-launcher/musica-indice";
const VIDEO_INDEX_KEY = "rota-launcher/video-indice";

type Saved = { roots?: MediaEntry[]; volume?: number; shuffle?: boolean; repeat?: Repeat; queue?: number[]; order?: number[]; cursor?: number };

type Snapshot = {
  ready: boolean;
  roots: MediaEntry[];
  tracks: Track[];
  truncated: boolean;
  /** Tracks found so far while the folders are being read; null when idle. */
  scanning: number | null;
  queue: Track[];
  /** Its `position` is not kept current: the seconds played are in the progress below. */
  state: PlayerState;
  volume: number;
  /** A picture found in the folder of the current track. */
  cover: string | null;
};

let snap: Snapshot = {
  ready: false,
  roots: [],
  tracks: [],
  truncated: false,
  scanning: null,
  queue: [],
  state: initialPlayer(0),
  volume: 12,
  cover: null,
};
const listeners = new Set<() => void>();
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
const getSnap = () => snap;

function set(patch: Partial<Snapshot>) {
  const keys = Object.keys(patch) as (keyof Snapshot)[];
  let changed = false;
  let trackChanged = false;
  let persistentChanged = false;

  for (const key of keys) {
    if (Object.is(snap[key], patch[key])) continue;
    changed = true;
    if (key === "queue" || key === "state") trackChanged = true;
    if (key === "ready" || key === "roots" || key === "tracks" || key === "queue" || key === "state" || key === "volume") {
      persistentChanged = true;
    }
  }

  // Ignore duplicate native status/progress notifications. The USB scan count and
  // album-cover changes are UI-only and must not serialize the music settings.
  if (!changed) return;

  snap = { ...snap, ...patch };
  for (const listener of listeners) listener();

  if (trackChanged) followCover();
  if (persistentChanged) scheduleSave();

  if (keys.includes("state")) {
    if (snap.state.playing) {
      if (playerReleaseTimer) clearTimeout(playerReleaseTimer);
      playerReleaseTimer = null;
    } else {
      schedulePausedPlayerRelease();
    }
  }
}

/** Seconds played and length of the current track, apart from the rest so only the progress bar follows each second. */
export type Progress = { position: number; duration: number };
let progress: Progress = { position: 0, duration: 0 };
const progressListeners = new Set<() => void>();
const subscribeProgress = (listener: () => void) => {
  progressListeners.add(listener);
  return () => {
    progressListeners.delete(listener);
  };
};
const getProgress = () => progress;
function setProgress(position: number, duration: number) {
  if (position === progress.position && duration === progress.duration) return;
  progress = { position, duration };
  for (const listener of progressListeners) listener();
}
export function useProgress(): Progress {
  return useSyncExternalStore(subscribeProgress, getProgress, getProgress);
}

let player: AudioPlayer | null = null;
let audioModeReady: Promise<void> = Promise.resolve();
let playerReleaseTimer: ReturnType<typeof setTimeout> | null = null;
let playerAppStateSubscription: ReturnType<typeof AppState.addEventListener> | null = null;
let loadedUri: string | null = null;
let failedUri: string | null = null;
let finishedAt = 0;
/** When play was last asked for: the sound takes a moment to report that it started. */
let commandAt = 0;
let scanTurn = 0;
let say: (message: string) => void = () => {};

const nowTrack = (): Track | undefined => snap.queue[currentTrack(snap.state)];

// ---- Cover: read from the folder once, after the track has started, and remembered.
const covers = new Map<string, string | null>();
let coverFolder: string | undefined;
function followCover() {
  const folder = nowTrack()?.folderUri;
  if (folder === coverFolder) return;
  coverFolder = folder;
  const known = folder ? covers.get(folder) : null;
  if (known !== undefined) {
    if (snap.cover !== known) set({ cover: known });
    return;
  }
  if (snap.cover !== null) set({ cover: null });
  setTimeout(() => {
    if (!folder || covers.has(folder)) return;
    const found = findCover(folder);
    if (covers.size >= 64) {
      const oldest = covers.keys().next().value;
      if (oldest !== undefined) covers.delete(oldest);
    }
    covers.set(folder, found);
    if (coverFolder === folder && found) set({ cover: found });
  }, 400);
}

// ---- Saving: the folders, the modes and the queue, a moment after they stop changing.
let saveTimer: ReturnType<typeof setTimeout> | null = null;
let lastSaved = "";
let indexCache: { tracks: Track[]; map: Map<string, number> } | null = null;
function scheduleSave() {
  if (!snap.ready || saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    const { tracks, queue, state, roots, volume } = snap;
    if (indexCache?.tracks !== tracks) indexCache = { tracks, map: new Map(tracks.map((track, at) => [track.uri, at])) };
    const map = indexCache.map;
    const places = queue.map((track) => map.get(track.uri) ?? -1);
    const whole = places.every((at) => at >= 0);
    const saved: Saved = { roots, volume, shuffle: state.shuffle, repeat: state.repeat, queue: whole ? places : [], order: whole ? state.order : [], cursor: state.cursor };
    const text = JSON.stringify(saved);
    if (text === lastSaved) return;
    lastSaved = text;
    AsyncStorage.setItem(SETTINGS_KEY, text).catch(() => {});
  }, 600);
}

// ---- Sound
/**
 * A paused player no longer needs a decoder or audio session forever.
 * Keep it briefly for quick resume, then release native resources. Playing audio is never released.
 */
function schedulePausedPlayerRelease() {
  if (!player || snap.state.playing) return;
  if (playerReleaseTimer) clearTimeout(playerReleaseTimer);
  const idlePlayer = player;
  playerReleaseTimer = setTimeout(() => {
    playerReleaseTimer = null;
    if (player !== idlePlayer || snap.state.playing) return;

    player = null;
    loadedUri = null;
    failedUri = null;
    try {
      idlePlayer.remove();
    } catch {
      // Native player may already have been released by Android.
    }

    playerAppStateSubscription?.remove();
    playerAppStateSubscription = null;

    const held = globalThis as { __rotaLauncherPlayer?: AudioPlayer };
    if (held.__rotaLauncherPlayer === idlePlayer) delete held.__rotaLauncherPlayer;
  }, 60_000);
}

function ensurePlayer(): AudioPlayer | null {
  if (player) return player;
  const Audio = getAudioModule();
  if (!Audio) return null;

  try {
    // Audio playback is initialized on the first actual playback command, not on launcher startup.
    // This keeps the home screen lighter when the owner uses another music app.
    const held = globalThis as { __rotaLauncherPlayer?: AudioPlayer };
    try {
      held.__rotaLauncherPlayer?.remove();
    } catch {
      // A player left by a previous fast refresh may already be gone.
    }

    audioModeReady = Audio.setAudioModeAsync({
      shouldPlayInBackground: true,
      playsInSilentMode: true,
      interruptionMode: "doNotMix",
    }).catch(() => {});

    const created = Audio.createAudioPlayer(null, { updateInterval: 1000 });
    player = created;
    held.__rotaLauncherPlayer = created;
    created.volume = systemVolumeAvailable ? 1 : snap.volume / VOLUME_MAX;
    created.addListener("playbackStatusUpdate", onStatus);
    playerAppStateSubscription ??= AppState.addEventListener("change", (state) => {
      if (state === "active") syncFromSound();
    });
    return created;
  } catch {
    player = null;
    say("Não foi possível iniciar o reprodutor de áudio");
    return null;
  }
}

function load(track: Track | undefined, autoplay: boolean) {
  if (!track) return;
  const activePlayer = ensurePlayer();
  if (!activePlayer) return;

  try {
    // Only one song at a time: the one before stops before the next is opened in the same player.
    activePlayer.pause();
    activePlayer.replace({ uri: track.uri });
    loadedUri = track.uri;
    setProgress(0, 0);
    if (autoplay) {
      commandAt = Date.now();
      // On first use, wait until Android has applied the audio-focus/background mode.
      void audioModeReady.then(() => {
        // A pause or a newer track may have been requested while Android configured audio focus.
        if (player === activePlayer && loadedUri === track.uri && snap.state.playing) activePlayer.play();
      });
    }
  } catch {
    say(`Não foi possível abrir ${trackTitle(track.name)}`);
    return;
  }
  try {
    // Keeps the music going, with controls in the notification, while another app is on screen.
    activePlayer.setActiveForLockScreen(true, { title: trackTitle(track.name), artist: track.folderName });
  } catch {
    // Sound still plays without the notification.
  }
}

function onStatus(status: AudioStatus) {
  if (!player) return;
  const current = snap.state;
  if ((status as { error?: unknown }).error && failedUri !== loadedUri) {
    failedUri = loadedUri;
    const failed = nowTrack();
    say(failed ? `Não foi possível tocar ${trackTitle(failed.name)}` : "Não foi possível tocar a música");
    set({ state: { ...current, playing: false } });
    return;
  }
  if (status.didJustFinish) {
    // The same ending can be reported twice.
    if (Date.now() - finishedAt < 800) return;
    finishedAt = Date.now();
    const after = next({ ...current, playing: true }, "ended");
    if (!after.playing) {
      player.pause();
      player.seekTo(0).catch(() => {});
      setProgress(0, progress.duration);
    } else if (after.cursor === current.cursor) {
      const same = player;
      commandAt = Date.now();
      same.seekTo(0).then(() => same.play()).catch(() => {});
      setProgress(0, progress.duration);
    } else {
      load(snap.queue[currentTrack(after)], true);
    }
    set({ state: after });
    return;
  }
  if (!status.isLoaded) return;
  // With another app in front nobody sees the bar: the seconds are read again when the launcher returns.
  if (AppState.currentState === "active") {
    setProgress(Math.max(0, Math.floor(status.currentTime || 0)), Number.isFinite(status.duration) && status.duration > 0 ? status.duration : progress.duration);
  }
  // Follows a pause made outside the screen: the notification, a call, another player taking over.
  const settling = status.isBuffering || Date.now() - commandAt < 1500;
  const playing = settling ? current.playing : status.playing;
  if (playing !== current.playing) set({ state: { ...current, playing } });
}

/** What the sound is really doing, read when the launcher comes back to the front. */
function syncFromSound() {
  if (!player || !loadedUri) return;
  try {
    const duration = player.duration;
    setProgress(Math.max(0, Math.floor(player.currentTime || 0)), Number.isFinite(duration) && duration > 0 ? duration : progress.duration);
    const playing = player.playing;
    if (Date.now() - commandAt >= 1500 && playing !== snap.state.playing) set({ state: { ...snap.state, playing } });
  } catch {
    // The next report from the sound corrects the screen.
  }
}

// The folders, the library and the last queue come back paused: nothing starts playing by itself.
async function restore() {
  try {
    const [rawSettings, rawIndex] = await Promise.all([AsyncStorage.getItem(SETTINGS_KEY), AsyncStorage.getItem(INDEX_KEY)]);
    // The list of videos an earlier version kept is no longer used.
    void AsyncStorage.removeItem(VIDEO_INDEX_KEY).catch(() => {});
    const saved: Saved = rawSettings ? JSON.parse(rawSettings) : {};
    const index = rawIndex ? unpackIndex(JSON.parse(rawIndex)) : [];
    const restored = (saved.queue ?? []).map((at) => index[at]).filter((track): track is Track => !!track);
    const whole = restored.length > 0 && restored.length === saved.queue?.length && saved.order?.length === restored.length;
    const modes = { shuffle: !!saved.shuffle, repeat: saved.repeat ?? ("off" as Repeat) };
    // Where the device's own volume is in reach, it is the one shown and the player stays at full.
    const volume = systemVolumeAvailable ? snap.volume : typeof saved.volume === "number" ? stepVolume(saved.volume, 0) : snap.volume;
    if (player && !systemVolumeAvailable) player.volume = volume / VOLUME_MAX;
    set({
      ready: true,
      roots: Array.isArray(saved.roots) ? saved.roots : [],
      volume,
      tracks: index,
      truncated: index.length >= TRACK_LIMIT,
      queue: whole ? restored : [],
      state: whole
        ? { order: saved.order!, cursor: Math.min(Math.max(0, saved.cursor ?? 0), restored.length - 1), position: 0, playing: false, ...modes }
        : { ...initialPlayer(0), ...modes },
    });
  } catch {
    // A damaged save starts clean.
    set({ ready: true });
  }
}

let started = false;
function start() {
  if (started) return;
  started = true;
  // The native audio player is created lazily by ensurePlayer() on the first play command.
  if (systemVolumeAvailable) {
    followSystemVolume();
    onSystemVolume((volume) => {
      if (volume > 0) lastAudibleVolume = volume;
      if (volume !== snap.volume) set({ volume });
    });
    AppState.addEventListener("change", (state) => {
      if (state === "active") followSystemVolume();
    });
  }
  // Let the first HOME frame draw before parsing a potentially large saved USB music index.
  // The welcome screen remains visible during this short idle window; saved music is still restored automatically.
  setTimeout(() => void restore(), 350);
}

/** Shows the device's media volume as it is now: it may have been changed with another app in front. */
function followSystemVolume() {
  void volumeTurn.then(readSystemVolume).then((volume) => {
    if (volume !== null && volume !== snap.volume) set({ volume });
  });
}

// ---- Commands
function move(after: PlayerState) {
  const current = snap.state;
  if (snap.queue.length === 0) return;
  const target = snap.queue[currentTrack(after)];
  if (after.cursor !== current.cursor || loadedUri !== target?.uri) {
    load(target, after.playing);
  } else {
    player?.seekTo(0).catch(() => {});
    setProgress(0, progress.duration);
    if (!after.playing) player?.pause();
  }
  set({ state: after });
}

function playList(list: Track[], index: number) {
  if (list.length === 0) return;
  const started = startQueue(list.length, index, snap.state.shuffle, snap.state.repeat);
  failedUri = null;
  set({ state: { ...started, playing: true }, queue: list });
  load(list[currentTrack(started)], true);
}

/** False when there is nothing to play yet. */
function toggle(): boolean {
  if (playerReleaseTimer) clearTimeout(playerReleaseTimer);
  playerReleaseTimer = null;
  const current = snap.state;
  const now = nowTrack();
  if (!now) {
    if (snap.tracks.length === 0) return false;
    playList(snap.tracks, 0);
    return true;
  }
  if (current.playing) {
    commandAt = 0;
    player?.pause();
    set({ state: { ...current, playing: false } });
  } else {
    failedUri = null;
    if (loadedUri !== now.uri) load(now, true);
    else {
      commandAt = Date.now();
      const activePlayer = player;
      const uri = now.uri;
      void audioModeReady.then(() => {
        if (activePlayer && player === activePlayer && loadedUri === uri && snap.state.playing) {
          activePlayer.play();
        }
      });
    }
    set({ state: { ...current, playing: true } });
  }
  return true;
}

async function rescan(list: MediaEntry[] = snap.roots) {
  const turn = ++scanTurn;
  set({ scanning: 0 });
  try {
    let lastProgressCount = -1;
    let lastProgressAt = 0;
    const found = await scanTracks(list, (count) => {
      if (scanTurn !== turn) return;
      const now = Date.now();
      // Keep feedback responsive without forcing the entire app to render for every folder.
      if (lastProgressCount < 0 || count - lastProgressCount >= 24 || now - lastProgressAt >= 180) {
        lastProgressCount = count;
        lastProgressAt = now;
        set({ scanning: count });
      }
    });
    if (scanTurn !== turn) return;
    covers.clear();
    // Publish the completed library and stop the progress state in one notification.
    set({ tracks: found.tracks, truncated: found.truncated, scanning: null });
    await AsyncStorage.setItem(INDEX_KEY, JSON.stringify(packIndex(found.tracks)));
    if (found.unreadable.length > 0) say(`Sem acesso a ${found.unreadable.join(", ")}: confira se o pendrive está conectado`);
    else if (list.length > 0) {
      say(found.tracks.length === 1 ? "1 música encontrada" : `${found.tracks.length} músicas encontradas`);
    }
  } catch {
    say("Não foi possível ler as pastas");
  } finally {
    if (scanTurn === turn) set({ scanning: null });
  }
}

async function addFolder() {
  // The folder picker is Android's own screen: the launcher comes back where it was.
  startErrand();
  const root = await pickRoot();
  if (!root) return;
  if (snap.roots.some((item) => item.uri === root.uri)) {
    say("Essa pasta já está na lista");
    return;
  }
  const list = [...snap.roots, root];
  set({ roots: list });
  await rescan(list);
}

function removeFolder(uri: string) {
  const list = snap.roots.filter((item) => item.uri !== uri);
  set({ roots: list });
  void rescan(list);
}

/** Presses are answered one after the other, each from where the device's volume then is. */
let volumeTurn: Promise<unknown> = Promise.resolve();
let lastAudibleVolume = 12;

/**
 * − and + change the media volume of the device, as its volume keys do. Where that is out of reach (Quick view,
 * an installation made before it was added) they change the volume of this player alone.
 */
function changeVolume(delta: number) {
  if (!systemVolumeAvailable) {
    const volume = stepVolume(snap.volume, delta);
    if (player) player.volume = volume / VOLUME_MAX;
    if (volume > 0) lastAudibleVolume = volume;
    set({ volume });
    return;
  }
  volumeTurn = volumeTurn
    .then(() => stepSystemVolume(delta))
    .then((volume) => {
      if (volume === null) say("O Android não deixou mudar o volume");
      else if (volume !== snap.volume) {
        if (volume > 0) lastAudibleVolume = volume;
        set({ volume });
      }
    });
}

/** One touch mutes the Android media stream; the next restores the previous audible level. */
function toggleMute() {
  const target = snap.volume > 0 ? 0 : Math.max(1, lastAudibleVolume);
  if (snap.volume > 0) lastAudibleVolume = snap.volume;
  if (!systemVolumeAvailable) {
    if (player) player.volume = target / VOLUME_MAX;
    set({ volume: target });
    return;
  }
  volumeTurn = volumeTurn
    .then(() => setSystemVolume(target))
    .then((volume) => {
      if (volume === null) say("O Android não deixou silenciar o volume");
      else {
        if (volume > 0) lastAudibleVolume = volume;
        set({ volume });
      }
    });
}

const commands = {
  /** False where the sound part is missing: an installation made before it was added. */
  soundAvailable,
  storageAvailable,
  playList,
  toggle,
  skip: () => move(next(snap.state, "manual")),
  back: () => move(previous({ ...snap.state, position: progress.position })),
  shuffle: () => set({ state: toggleShuffle(snap.state) }),
  repeat: () => set({ state: { ...snap.state, repeat: cycleRepeat(snap.state.repeat) } }),
  /** Moves the song to a point of its length, from 0 (the start) to 1. */
  seek: (fraction: number) => {
    if (!player || !nowTrack() || progress.duration <= 0) return;
    const to = Math.max(0, Math.min(progress.duration - 1, fraction * progress.duration));
    player.seekTo(to).catch(() => {});
    setProgress(Math.floor(to), progress.duration);
  },
  changeVolume,
  toggleMute,
  addFolder,
  removeFolder,
  rescan: () => rescan(),
};

export type Music = ReturnType<typeof useMusic>;

export function useMusic(notify: (message: string) => void) {
  const now = useSyncExternalStore(subscribe, getSnap, getSnap);
  useEffect(() => {
    say = notify;
  });
  useEffect(start, []);
  return useMemo(() => ({ ...commands, ...now, track: now.queue[currentTrack(now.state)] as Track | undefined }), [now]);
}
