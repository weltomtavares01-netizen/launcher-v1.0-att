// Queue rules for the built-in player, kept free of React so they can be tested.
export type Repeat = "off" | "all" | "one";

export type PlayerState = {
  /** Track indexes in play order. */
  order: number[];
  /** Position in `order`. */
  cursor: number;
  /** Seconds into the current track. */
  position: number;
  playing: boolean;
  shuffle: boolean;
  repeat: Repeat;
};

export const RESTART_AFTER_SECONDS = 3;

export function initialPlayer(total: number): PlayerState {
  return { order: Array.from({ length: total }, (_, i) => i), cursor: 0, position: 0, playing: false, shuffle: false, repeat: "off" };
}

export function currentTrack(state: PlayerState): number {
  return state.order[state.cursor] ?? 0;
}

/** Next track. `ended` is the track finishing by itself; `manual` is the button. */
export function next(state: PlayerState, reason: "manual" | "ended"): PlayerState {
  if (reason === "ended" && state.repeat === "one") return { ...state, position: 0 };
  const last = state.cursor >= state.order.length - 1;
  if (!last) return { ...state, cursor: state.cursor + 1, position: 0 };
  if (state.repeat === "all") return { ...state, cursor: 0, position: 0 };
  // End of the queue with repeat off: stop on the last track.
  return { ...state, position: 0, playing: false };
}

/** Past three seconds the button restarts the track; before that it goes to the one before. */
export function previous(state: PlayerState): PlayerState {
  if (state.position > RESTART_AFTER_SECONDS) return { ...state, position: 0 };
  if (state.cursor > 0) return { ...state, cursor: state.cursor - 1, position: 0 };
  if (state.repeat === "all") return { ...state, cursor: state.order.length - 1, position: 0 };
  return { ...state, position: 0 };
}

/** Shuffle keeps the current track playing and puts every other track after it, each once. */
export function toggleShuffle(state: PlayerState, random: () => number = Math.random): PlayerState {
  const current = currentTrack(state);
  if (state.shuffle) {
    return { ...state, shuffle: false, order: [...state.order].sort((a, b) => a - b), cursor: current };
  }
  const rest = state.order.filter((track) => track !== current);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return { ...state, shuffle: true, order: [current, ...rest], cursor: 0 };
}

export function cycleRepeat(repeat: Repeat): Repeat {
  return repeat === "off" ? "all" : repeat === "all" ? "one" : "off";
}

export const VOLUME_MAX = 30;

export function stepVolume(volume: number, delta: number): number {
  return Math.min(VOLUME_MAX, Math.max(0, volume + delta));
}

/** The device's media volume, from 0 to 1, as one of the 0 to 30 steps shown. */
export function volumeStep(fraction: number): number {
  return Math.min(VOLUME_MAX, Math.max(0, Math.round(fraction * VOLUME_MAX)));
}

/** What the device is asked for a step: the middle of the step, because the device rounds down to its own levels. */
export function volumeFraction(step: number): number {
  if (step <= 0) return 0;
  if (step >= VOLUME_MAX) return 1;
  return (step + 0.5) / VOLUME_MAX;
}

/** A new queue that starts on the chosen track; with shuffle on, that track plays first and the rest follow in random order. */
export function startQueue(total: number, start: number, shuffle: boolean, repeat: Repeat, random: () => number = Math.random): PlayerState {
  const base = { ...initialPlayer(total), cursor: Math.min(Math.max(0, start), Math.max(0, total - 1)), repeat };
  return shuffle ? toggleShuffle(base, random) : base;
}
