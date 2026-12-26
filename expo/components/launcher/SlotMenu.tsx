import { Pressable, Text, View } from "react-native";

import { useScale } from "./scale";
import { TextButton } from "./ui";

/** What can be done with one home shortcut, shown over the home panel after a long press. */
export function SlotMenu({
  title,
  note,
  items,
  onClose,
}: {
  title: string;
  note?: string;
  items: { label: string; primary?: boolean; onPress: () => void }[];
  onClose: () => void;
}) {
  const s = useScale();
  return (
    <View className="absolute inset-0 items-center justify-center" accessibilityViewIsModal>
      <Pressable className="absolute inset-0 bg-black/60" accessibilityRole="button" accessibilityLabel="Fechar" onPress={onClose} />
      <View
        className="border-hairline border-border bg-card"
        style={{ width: s.px(600), minWidth: 300, borderRadius: s.px(32), padding: s.px(32), gap: s.px(16) }}
      >
        <Text className="font-semibold text-foreground" accessibilityRole="header" numberOfLines={1} style={{ fontSize: s.type(32, 16), lineHeight: s.type(32, 16) * 1.25 }}>
          {title}
        </Text>
        {note ? (
          <Text className="text-muted-foreground" style={{ fontSize: s.type(22, 12), lineHeight: s.type(22, 12) * 1.35 }}>
            {note}
          </Text>
        ) : undefined}
        {items.map((item) => (
          <TextButton key={item.label} label={item.label} primary={item.primary} onPress={item.onPress} />
        ))}
        <TextButton label="Cancelar" onPress={onClose} />
      </View>
    </View>
  );
}
