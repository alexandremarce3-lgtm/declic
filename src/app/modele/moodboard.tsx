import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { TextField } from '@/components/ui/TextField';
import { ALLOWANCE_IDS, MOOD_STYLE_IDS, SENSITIVE_ALLOWANCES, toAllowance, toMoodStyle } from '@/content/collabModel';
import { useCollab } from '@/hooks/useCollab';
import { useI18n } from '@/i18n';
import { useProgress, type Moodboard } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';

/**
 * Quête « Mon moodboard » : styles aimés, ce que j'accepte et ce que je refuse. Préremplit le Contrat-Minute.
 * Enregistré sous forme d'identifiants (valables dans toutes les langues). Les niveaux sensibles
 * ne s'affichent qu'aux personnes ayant déclaré leur majorité.
 */
export default function MoodboardScreen() {
  const { spacing } = useTheme();
  const { t } = useI18n();
  const m = t.model;
  const L = useCollab();
  const { stored, setMoodboard, completeQuest } = useProgress();
  const insets = useSafeAreaInsets();
  const adult = stored.profile.adult === true;

  // Conversion des anciennes versions (libellés français) en identifiants
  const [mb, setMb] = useState<Moodboard>(() => ({
    ...stored.moodboard,
    styles: stored.moodboard.styles.map(toMoodStyle).filter((x): x is NonNullable<typeof x> => x !== null),
    accepts: stored.moodboard.accepts.map(toAllowance).filter((x): x is NonNullable<typeof x> => x !== null),
  }));
  const levels = ALLOWANCE_IDS.filter((id) => adult || !SENSITIVE_ALLOWANCES.includes(id));

  const toggle = (k: 'styles' | 'accepts', v: string) =>
    setMb((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));


  const canSave = mb.styles.length > 0 && mb.accepts.length > 0;

  return (
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: spacing.md, paddingBottom: insets.bottom + spacing.xl, gap: spacing.md }}>
      <AppText muted>{m.moodboardIntro}</AppText>

      <AppText variant="overline" muted>
        {m.stylesTitle}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {MOOD_STYLE_IDS.map((s) => (
          <Chip key={s} label={L.moodStyles[s]} on={mb.styles.includes(s)} onPress={() => toggle('styles', s)} />
        ))}
      </View>

      <AppText variant="overline" muted>
        {m.acceptsTitle}
      </AppText>
      <AppText variant="caption" muted>
        {m.acceptsLead}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
        {levels.map((id) => (
          <Chip key={id} label={L.allowances[id]} tone={SENSITIVE_ALLOWANCES.includes(id) ? 'danger' : 'primary'} on={mb.accepts.includes(id)} onPress={() => toggle('accepts', id)} />
        ))}
      </View>

      <AppText variant="overline" muted>
        {m.notesTitle}
      </AppText>
      <TextField value={mb.notes} onChangeText={(v) => setMb((x) => ({ ...x, notes: v }))} placeholder={m.notesPlaceholder} multiline maxLength={400} />

      <Button
        label={m.saveMoodboard}
        disabled={!canSave}
        onPress={() => {
          // Tout ce qui n'est pas accepté est explicitement refusé (repris dans l'accord)
          const refuses = ALLOWANCE_IDS.filter((id) => !mb.accepts.includes(id));
          setMoodboard({ ...mb, refuses });
          completeQuest('moodboard');
          router.back();
        }}
      />
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>
        {m.moodboardNote}
      </AppText>
    </ScrollView>
  );
}
