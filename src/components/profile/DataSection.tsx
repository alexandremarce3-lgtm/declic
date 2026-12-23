import { router } from 'expo-router';
import { Linking, View } from 'react-native';
import { Alert } from '@/lib/alert';
import { EDITOR, EDITOR_INCOMPLETE } from '@/config/editor';
import { useWipeAll } from '@/hooks/useWipeAll';
import { useI18n } from '@/i18n';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { ListGroup, ListRow } from '../ui/ListGroup';

/** « Mes données et mentions » du profil : textes juridiques, signalement, effacement total. */
export function DataSection() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const l = t.legal;
  const wipeAll = useWipeAll();

  const report = () => {
    if (EDITOR_INCOMPLETE) {
      Alert.alert(l.report, l.reportNotConfigured);
      return;
    }
    const subject = encodeURIComponent(l.reportSubject);
    Linking.openURL(`mailto:${EDITOR.email}?subject=${subject}`).catch(() => Alert.alert(l.report, l.reportFallback(EDITOR.email)));
  };

  const confirmWipe = () =>
    Alert.alert(l.wipeTitle, l.wipeBody, [
      { text: l.cancel, style: 'cancel' },
      { text: l.wipeOk, style: 'destructive', onPress: wipeAll },
    ]);

  return (
    <View style={{ gap: spacing.sm }}>
      <AppText variant="overline" muted accessibilityRole="header">
        {l.sectionTitle}
      </AppText>
      <ListGroup>
        <ListRow label={t.about.link} onPress={() => router.push('/a-propos')} />
        {(['confidentialite', 'conditions', 'mentions'] as const).map((d) => (
          <ListRow key={d} label={l.links[d]} onPress={() => router.push({ pathname: '/legal/[doc]', params: { doc: d } })} />
        ))}
        <ListRow label={l.report} onPress={report} />
        <ListRow label={l.wipe} onPress={confirmWipe} danger />
      </ListGroup>
      <AppText variant="caption" muted>
        {l.wipeLead}
      </AppText>
    </View>
  );
}
