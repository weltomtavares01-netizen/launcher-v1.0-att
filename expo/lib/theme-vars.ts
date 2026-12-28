import { vars } from "nativewind";

import { channels } from "./personalization";
import type { ThemeColors } from "./theme";

/** The style sheet's color variables for `colors`: put in the `style` of a view, everything inside it takes them. */
export function themeVarsOf(colors: ThemeColors) {
  return vars({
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
  });
}
