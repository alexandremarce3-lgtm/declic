import AsyncStorage from '@react-native-async-storage/async-storage';
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useEffect, useState } from 'react';
import { Platform, ScrollView, Switch, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { useI18n } from '@/i18n';
import { Alert } from '@/lib/alert';
import { buildBackup, formatBytes, parseBackup } from '@/lib/backup';
import { useJournal } from '@/storage/journal';
import { useProgress } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';
import { PrivacyNote } from '@/components/ui/PrivacyNote';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

const LAST_KEY = '@declic/last-backup';

/** Version web : le navigateur enregistre le fichier dans les téléchargements. */
function downloadInBrowser(name: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Sauvegarde : exporter la progression (et le carnet) dans un fichier JSON à garder où l'on veut,
 * puis l'importer sur ce téléphone ou un autre. Aucun compte, aucun serveur.
 */
export default function BackupScreen() {
  const { colors, spacing } = useTheme();
  const { t } = useI18n();
  const b = t.backup;
  const { stored, restore } = useProgress();
  const journal = useJournal();
  const insets = useSafeAreaInsets();
  const [withPhotos, setWithPhotos] = useState(true);
  const [busy, setBusy] = useState<'export' | 'import' | null>(null);
  const [last, setLast] = useState<string | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(LAST_KEY).then(setLast).catch(() => {});
  }, []);

  const photoBytes = journal.photosSize();
  const units: [string, string, string] = [b.units.b, b.units.kb, b.units.mb];

  const doExport = async () => {
    setBusy('export');
    try {
      const backup = buildBackup(stored, await journal.exportEntries(withPhotos));
      const day = backup.exportedAt.slice(0, 10);
      const name = `declic-sauvegarde-${day}.json`;
      if (Platform.OS === 'web') {
        downloadInBrowser(name, JSON.stringify(backup));
      } else {
        const file = new File(Paths.cache, name);
        file.create({ overwrite: true });
        await file.write(JSON.stringify(backup));
        if (!(await Sharing.isAvailableAsync())) throw new Error('sharing');
        await Sharing.shareAsync(file.uri, { mimeType: 'application/json', UTI: 'public.json', dialogTitle: b.shareTitle });
      }
      await AsyncStorage.setItem(LAST_KEY, backup.exportedAt);
      setLast(backup.exportedAt);
    } catch {
      Alert.alert(b.exportTitle, b.exportError);
    } finally {
      setBusy(null);
    }
  };

  const doImport = async () => {
    setBusy('import');
    try {
      const picked = await DocumentPicker.getDocumentAsync({ type: '*/*', copyToCacheDirectory: true });
      if (picked.canceled || !picked.assets?.length) return;
      const asset = picked.assets[0];
      const text = Platform.OS === 'web' ? await (await fetch(asset.uri)).text() : await new File(asset.uri).text();
      const parsed = parseBackup(text);
      if (!parsed.ok) {
        Alert.alert(b.importTitle, b.errors[parsed.error]);
        return;
      }
      const { backup } = parsed;
      const p = backup.progress;
      const summary = b.summary(
        t.journal.date(backup.exportedAt),
        Object.keys(p.sheets ?? {}).length,
        Object.keys(p.challenges ?? {}).length,
        backup.journal.filter((e) => e.data).length,
      );
      Alert.alert(b.importTitle, `${summary}\n\n${b.mergeNote}`, [
        { text: b.cancel, style: 'cancel' },
        {
          text: b.importOk,
          onPress: async () => {
            restore(p);
            const photos = await journal.importEntries(backup.journal);
            Alert.alert(b.importTitle, b.importDone(photos));
          },
        },
      ]);
    } catch {
      Alert.alert(b.importTitle, b.errors.notJson);
    } finally {
      setBusy(null);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: insets.bottom + spacing.xl, gap: spacing.lg }}>
      <AppText muted>{b.intro}</AppText>

      <Card>
        <AppText variant="overline" color={colors.accentInk}>
          {b.exportTitle.toUpperCase()}
        </AppText>
        <AppText>{b.exportBody}</AppText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <AppText>{b.withPhotos(journal.entries.length)}</AppText>
            <AppText variant="caption" muted>
              {journal.entries.length ? b.photosWeight(formatBytes(photoBytes, t.format.decimal, units)) : b.noPhotos}
            </AppText>
          </View>
          <Switch
            value={withPhotos}
            onValueChange={setWithPhotos}
            disabled={!journal.entries.length}
            trackColor={{ true: colors.primary, false: colors.surfaceAlt }}
            accessibilityLabel={b.withPhotos(journal.entries.length)}
          />
        </View>
        <Button label={b.exportCta} onPress={doExport} icon="download" busy={busy === 'export'} disabled={busy !== null} />
        <AppText variant="caption" muted>
          {last ? b.lastExport(t.journal.date(last)) : b.neverExported}
        </AppText>
      </Card>

      <Card>
        <AppText variant="overline" color={colors.accentInk}>
          {b.importTitle.toUpperCase()}
        </AppText>
        <AppText>{b.importBody}</AppText>
        <Button label={b.importCta} onPress={doImport} kind="secondary" busy={busy === 'import'} disabled={busy !== null} />
      </Card>

      <PrivacyNote>{b.privacy}</PrivacyNote>
    </ScrollView>
  );
}
