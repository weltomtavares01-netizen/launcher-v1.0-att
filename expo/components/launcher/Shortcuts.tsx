import { Image } from "expo-image";
import { memo } from "react";
import { Pressable, View, type ViewStyle } from "react-native";
import { Text } from "./LauncherText";

import type { InstalledApp } from "@/lib/launcher";
import { BUILTINS, isFixed, type Slot, slotLabel } from "@/lib/shortcuts";
import { useThemeColors } from "@/lib/theme";

import { useScale } from "./scale";
import { Icon } from "./ui";

// The shortcuts are drawn again only when they change themselves: a song starting, the volume or the clock
// leave them as they are, so those touches are answered without redrawing the whole home screen.

type Common = {
  slots: Slot[];
  /** The installed apps by package, for the icon of an app placed on the home screen. */
  apps: Map<string, InstalledApp>;
  /** Both must stay the same function between renders. */
  onOpen: (slot: Slot, index: number) => void;
  onHold: (slot: Slot, index: number) => void;
};

const Glyph = memo(function Glyph({ slot, icon, size, glyph }: { slot: Slot; icon: string | undefined; size: number; glyph: number }) {
  const colors = useThemeColors();
  if (icon) return <Image source={{ uri: icon }} contentFit="contain" cachePolicy="memory-disk" transition={0} recyclingKey={icon} style={{ width: size, height: size }} />;
  if (slot.kind === "builtin") return <Icon name={BUILTINS[slot.id].icon} android={BUILTINS[slot.id].android} size={glyph} color={colors.customButtons ? colors.primaryForeground : colors.foreground} />;
  return <Icon name={slot.kind === "app" ? "square.grid.2x2" : "plus"} size={glyph} color={slot.kind === "app" ? (colors.customButtons ? colors.primaryForeground : colors.foreground) : colors.mutedForeground} />;
});

/** The nine shortcuts of the classic home screen, three by three. */
export const ShortcutGrid = memo(function ShortcutGrid({ slots, apps, onOpen, onHold, box, gap, labelSize, rectangular = false }: Common & { box: number; gap: number; labelSize: number; rectangular?: boolean }) {
  const s = useScale();
  const colors = useThemeColors();
  return (
    <View style={{ flex: 14, gap }}>
      {[0, 1, 2].map((row) => (
        <View key={row} className="flex-1 flex-row" style={{ gap }}>
          {slots.slice(row * 3, row * 3 + 3).map((slot, column) => {
            const index = row * 3 + column;
            const label = slotLabel(slot);
            return (
              <Pressable
                key={index}
                className="flex-1 items-center justify-center active:opacity-60"
                accessibilityRole="button"
                accessibilityLabel={label}
                accessibilityHint={isFixed(index) ? "Atalho fixo" : "Segure para substituir o aplicativo"}
                onPress={() => onOpen(slot, index)}
                onLongPress={() => onHold(slot, index)}
              >
                <View
                  className="items-center justify-center border-hairline"
                  style={{
                    width: rectangular ? box * 1.46 : box,
                    height: rectangular ? box * 0.86 : box,
                    borderRadius: rectangular ? box * 0.15 : box * 0.24,
                    backgroundColor: slot.kind === "empty" || !colors.customButtons ? colors.secondary : colors.primary,
                    borderColor: slot.kind === "empty" || !colors.customButtons ? colors.border : colors.primary,
                  }}
                >
                  <Glyph slot={slot} icon={slot.kind === "app" ? apps.get(slot.packageName)?.icon : undefined} size={rectangular ? box * 0.52 : box * 0.66} glyph={rectangular ? box * 0.48 : box * 0.42} />
                </View>
                <Text
                  className={slot.kind === "empty" ? "text-muted-foreground" : "text-foreground"}
                  numberOfLines={1}
                  style={{ fontSize: labelSize, lineHeight: labelSize * 1.3, marginTop: s.px(12) }}
                >
                  {label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
});

/** The same nine shortcuts in one bar along the foot of the other home screens; `bare` draws no surface behind them. */
export const ShortcutBar = memo(function ShortcutBar({ slots, apps, onOpen, onHold, cardStyle, bare }: Common & { cardStyle: ViewStyle | undefined; bare?: boolean }) {
  const s = useScale();
  const colors = useThemeColors();
  const glyph = s.type(60, 28);
  const label = s.type(20, 11);
  return (
    <View
      className={bare ? "flex-row" : "flex-row border-hairline border-border bg-card"}
      style={bare ? undefined : [{ borderRadius: s.px(32), paddingVertical: s.px(14), paddingHorizontal: s.px(12) }, cardStyle]}
    >
      {slots.map((slot, index) => {
        const text = slotLabel(slot);
        return (
          <Pressable
            key={index}
            className="flex-1 items-center justify-center active:opacity-60"
            style={{ minHeight: s.tap(44), gap: s.px(8) }}
            accessibilityRole="button"
            accessibilityLabel={text}
            accessibilityHint={isFixed(index) ? "Atalho fixo" : "Segure para substituir o aplicativo"}
            onPress={() => onOpen(slot, index)}
            onLongPress={() => onHold(slot, index)}
          >
            <View
              className="items-center justify-center border-hairline"
              style={{
                width: glyph,
                height: glyph,
                borderRadius: s.px(14),
                backgroundColor: colors.customButtons && slot.kind !== "empty" ? colors.primary : "transparent",
                borderColor: colors.primary,
                borderWidth: colors.customButtons && slot.kind !== "empty" ? 1 : 0,
              }}
            >
              <Glyph slot={slot} icon={slot.kind === "app" ? apps.get(slot.packageName)?.icon : undefined} size={colors.customButtons ? glyph * 0.76 : glyph} glyph={glyph * 0.72} />
            </View>
            <Text
              className={slot.kind === "empty" ? "text-muted-foreground" : "text-foreground"}
              numberOfLines={1}
              style={{ fontSize: label, lineHeight: label * 1.3, alignSelf: "stretch", textAlign: "center" }}
            >
              {text}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
});
