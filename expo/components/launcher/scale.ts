import { createContext, useContext } from "react";

/** Sizes drawn for the 1280 × 720 head unit, following the height of the screen in use. */
export type Scale = {
  px: (n: number) => number;
  /** A text size that never goes under `min`. */
  type: (n: number, min: number) => number;
  /** A touch size that never goes under 44. */
  tap: (n: number) => number;
  side: number;
  top: number;
  bottom: number;
};

export const ScaleContext = createContext<Scale | null>(null);

export function useScale(): Scale {
  const scale = useContext(ScaleContext);
  if (!scale) throw new Error("useScale needs the panel's ScaleContext");
  return scale;
}
