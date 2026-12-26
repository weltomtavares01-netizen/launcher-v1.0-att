import { ScrollView, View } from "react-native";

import { launcherAvailable } from "@/lib/launcher";
import type { Music } from "@/lib/use-music";
import { useThemeColors } from "@/lib/theme";
import { TRACK_LIMIT } from "@/lib/usb";

import { useScale } from "./scale";
import { Icon, Panel, RoundButton, Row, SectionTitle, TextButton } from "./ui";

/** Where the music is looked for, the default home screen and the way to Android's own settings. */
export function SettingsPanel({
  music,
  isDefault,
  onBack,
  onSetDefault,
  onSystem,
  onResetShortcuts,
  onPersonalize,
}: {
  music: Music;
  isDefault: boolean;
  onBack: () => void;
  onSetDefault: () => void;
  onSystem: (action: string) => void;
  onResetShortcuts: () => void;
  onPersonalize: () => void;
}) {
  const s = useScale();
  const colors = useThemeColors();
  const count = music.tracks.length === 1 ? "1 música encontrada" : `${music.tracks.length} músicas encontradas`;
  const library =
    music.scanning !== null
      ? `Lendo as pastas… ${music.scanning} músicas até agora`
      : music.truncated
        ? `${count}: limite de ${TRACK_LIMIT} atingido, escolha pastas menores`
        : count;

  return (
    <Panel title="Ajustes" onBack={onBack}>
      <ScrollView contentContainerStyle={{ paddingBottom: s.px(32) }}>
        <SectionTitle>Aparência</SectionTitle>
        <Row
          icon="paintpalette"
          title="Personalização"
          subtitle="Layout da tela inicial, montadora, nome do veículo, tema e wallpaper"
          trailing={<Icon name="chevron.right" size={s.type(28, 16)} color={colors.mutedForeground} />}
          onPress={onPersonalize}
        />

        <SectionTitle>Pastas de música</SectionTitle>
        {music.roots.map((root) => (
          <Row
            key={root.uri}
            icon="folder"
            title={root.name}
            subtitle="Buscada com todas as subpastas"
            trailing={<RoundButton size={64} icon="trash" label={`Remover ${root.name}`} onPress={() => music.removeFolder(root.uri)} />}
          />
        ))}
        <Row
          icon="music.note"
          title={music.roots.length === 0 ? "Nenhuma pasta escolhida" : library}
          subtitle={
            music.storageAvailable
              ? "O pendrive aparece na lista de dispositivos ao adicionar uma pasta"
              : "A escolha de pastas funciona na launcher instalada no Android"
          }
        />
        <View className="flex-row flex-wrap" style={{ gap: s.px(16), marginTop: s.px(12) }}>
          <TextButton primary label="Adicionar pasta ou pendrive" disabled={!music.storageAvailable} onPress={() => void music.addFolder()} />
          <TextButton label="Ler as pastas de novo" disabled={music.roots.length === 0 || music.scanning !== null} onPress={() => void music.rescan()} />
        </View>

        <SectionTitle>Tela inicial</SectionTitle>
        <Row
          icon="house"
          title={isDefault ? "Esta launcher é a tela inicial do aparelho" : "Esta launcher ainda não é a tela inicial"}
          subtitle={
            launcherAvailable
              ? isDefault
                ? "O botão Home volta para cá"
                : "Defina como padrão para o botão Home voltar para cá"
              : "Disponível na launcher instalada no Android"
          }
        />
        <View className="flex-row flex-wrap" style={{ gap: s.px(16), marginTop: s.px(12) }}>
          <TextButton primary={!isDefault} label="Definir como tela inicial" disabled={!launcherAvailable || isDefault} onPress={onSetDefault} />
          <TextButton label="Escolher app inicial no Android" disabled={!launcherAvailable} onPress={() => onSystem("android.settings.HOME_SETTINGS")} />
          <TextButton label="Restaurar atalhos" onPress={onResetShortcuts} />
        </View>

        <SectionTitle>Aparelho</SectionTitle>
        <View className="flex-row flex-wrap" style={{ gap: s.px(16), marginTop: s.px(12) }}>
          <TextButton label="Configurações do Android" disabled={!launcherAvailable} onPress={() => onSystem("android.settings.SETTINGS")} />
          <TextButton label="Bluetooth" disabled={!launcherAvailable} onPress={() => onSystem("android.settings.BLUETOOTH_SETTINGS")} />
          <TextButton label="Som" disabled={!launcherAvailable} onPress={() => onSystem("android.settings.SOUND_SETTINGS")} />
        </View>
      </ScrollView>
    </Panel>
  );
}
