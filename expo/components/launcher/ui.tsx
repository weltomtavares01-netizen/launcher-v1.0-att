import { Image } from "expo-image";
import { type SFSymbol, SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Text } from "./LauncherText";

import { symbolProps } from "@/lib/symbols";
import { useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

import { useScale } from "./scale";

export function Icon({ name, android, size, color }: { name: SFSymbol; android?: string; size: number; color: string }) {
  return <SymbolView {...symbolProps(name, android ? { android: android as never } : {})} size={size} tintColor={color} />;
}

export function RoundButton({
  icon,
  android,
  label,
  onPress,
  disabled,
  size = 80,
  selected,
}: {
  icon: SFSymbol;
  android?: string;
  label: string;
  onPress: () => void;
  disabled?: boolean;
  size?: number;
  selected?: boolean;
}) {
  const s = useScale();
  const colors = useThemeColors();
  const side = s.tap(size);
  return (
    <Pressable
      className={cn("items-center justify-center active:opacity-60", selected ? "bg-primary" : "bg-secondary")}
      style={{ width: side, height: side, borderRadius: side / 2, opacity: disabled ? 0.4 : 1 }}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled, selected: !!selected }}
      disabled={disabled}
      onPress={onPress}
    >
      <Icon name={icon} android={android} size={s.type(size * 0.45, 20)} color={selected ? colors.primaryForeground : colors.foreground} />
    </Pressable>
  );
}

/** A fixed header shortcut to tune the real home screen without opening the full settings panel. */
export function HomeCustomizeButton({ onPress, size = 58 }: { onPress: () => void; size?: number }) {
  return <RoundButton icon="slider.horizontal.3" android="tune" label="Personalizar tela inicial" onPress={onPress} size={size} />;
}

/** The dedicated button of the home screen that changes between the light mode, for the day, and the dark mode. */
export function ModeButton({ light, onPress, size = 80 }: { light: boolean; onPress: () => void; size?: number }) {
  return <RoundButton icon={light ? "moon" : "sun.max"} label={light ? "Mudar para o modo escuro" : "Mudar para o modo claro"} onPress={onPress} size={size} />;
}

export function TextButton({ label, onPress, primary, disabled }: { label: string; onPress: () => void; primary?: boolean; disabled?: boolean }) {
  const s = useScale();
  return (
    <Pressable
      className={cn("items-center justify-center active:opacity-70", primary ? "bg-primary" : "bg-secondary")}
      style={{ minHeight: s.tap(72), borderRadius: s.tap(72) / 2, paddingHorizontal: s.px(36), opacity: disabled ? 0.4 : 1 }}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      disabled={disabled}
      onPress={onPress}
    >
      <Text className={cn("font-semibold", primary ? "text-primary-foreground" : "text-foreground")} style={{ fontSize: s.type(26, 14) }}>
        {label}
      </Text>
    </Pressable>
  );
}

/** A full screen over the home panel: back, a title, actions, and what it lists. */
export function Panel({
  title,
  onBack,
  actions,
  footer,
  children,
}: {
  title: string;
  onBack: () => void;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const s = useScale();
  return (
    <View
      className="absolute inset-0 bg-background"
      style={{ paddingLeft: s.side, paddingRight: s.side, paddingTop: s.top + s.px(20), paddingBottom: s.bottom + s.px(16) }}
    >
      <View className="flex-row items-center" style={{ gap: s.px(24), marginBottom: s.px(16) }}>
        <RoundButton icon="chevron.left" label="Voltar" onPress={onBack} />
        <Text
          className="flex-1 font-semibold text-foreground"
          accessibilityRole="header"
          numberOfLines={1}
          style={{ fontSize: s.type(40, 18), lineHeight: s.type(40, 18) * 1.25 }}
        >
          {title}
        </Text>
        {actions}
      </View>
      <View className="flex-1">{children}</View>
      {footer}
    </View>
  );
}

export function Row({
  icon,
  android,
  image,
  title,
  subtitle,
  trailing,
  onPress,
  onLongPress,
  active,
}: {
  icon?: SFSymbol;
  android?: string;
  image?: string;
  title: string;
  subtitle?: string;
  trailing?: ReactNode;
  onPress?: () => void;
  onLongPress?: () => void;
  /** The thing playing or chosen now. */
  active?: boolean;
}) {
  const s = useScale();
  const colors = useThemeColors();
  const mark = s.tap(64);
  const body = (
    <>
      {image ? (
        <Image source={{ uri: image }} contentFit="contain" style={{ width: mark, height: mark }} />
      ) : icon ? (
        <View className="items-center justify-center bg-secondary" style={{ width: mark, height: mark, borderRadius: mark * 0.24 }}>
          <Icon name={icon} android={android} size={mark * 0.5} color={active ? colors.primary : colors.foreground} />
        </View>
      ) : undefined}
      <View className="flex-1" style={{ gap: s.px(2) }}>
        <Text
          className={cn("font-medium", active ? "text-primary" : "text-foreground")}
          numberOfLines={1}
          style={{ fontSize: s.type(28, 15), lineHeight: s.type(28, 15) * 1.3 }}
        >
          {title}
        </Text>
        {subtitle ? (
          <Text className="text-muted-foreground" numberOfLines={1} style={{ fontSize: s.type(22, 12), lineHeight: s.type(22, 12) * 1.3 }}>
            {subtitle}
          </Text>
        ) : undefined}
      </View>
      {trailing}
    </>
  );
  const style = { minHeight: s.tap(88), gap: s.px(24), paddingVertical: s.px(8) };
  if (!onPress) {
    return (
      <View className="flex-row items-center" style={style}>
        {body}
      </View>
    );
  }
  return (
    <Pressable
      className="flex-row items-center active:opacity-60"
      style={style}
      accessibilityRole="button"
      accessibilityState={{ selected: !!active }}
      onPress={onPress}
      onLongPress={onLongPress}
    >
      {body}
    </Pressable>
  );
}

/** One line on what will appear here, and the action that fills it. */
export function Empty({ message, action }: { message: string; action?: ReactNode }) {
  const s = useScale();
  return (
    <View className="flex-1 items-center justify-center" style={{ gap: s.px(28), paddingHorizontal: s.px(80) }}>
      <Text className="text-center text-muted-foreground" style={{ fontSize: s.type(28, 15), lineHeight: s.type(28, 15) * 1.35 }}>
        {message}
      </Text>
      {action}
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  const s = useScale();
  return (
    <Text className="text-muted-foreground" accessibilityRole="header" style={{ fontSize: s.type(22, 12), marginTop: s.px(28), marginBottom: s.px(4) }}>
      {children}
    </Text>
  );
}

export function Pill({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const s = useScale();
  return (
    <Pressable
      className={cn("items-center justify-center active:opacity-70", selected ? "bg-primary" : "bg-secondary")}
      style={{ minHeight: s.tap(64), minWidth: 44, borderRadius: s.tap(64) / 2, paddingHorizontal: s.px(28) }}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
    >
      <Text className={cn("font-medium", selected ? "text-primary-foreground" : "text-foreground")} style={{ fontSize: s.type(24, 13) }}>
        {label}
      </Text>
    </Pressable>
  );
}
