import { router } from 'expo-router';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AppText } from '@/components/AppText';
import { QuestRow } from '@/components/QuestRow';
import { AdultGate } from '@/components/collab/AdultGate';
import { Button } from '@/components/ui/Button';
import { useCollab } from '@/hooks/useCollab';
import { useI18n } from '@/i18n';
import { QUEST_XP } from '@/lib/xp';
import { isSigned, useAgreements } from '@/storage/agreements';
import { useProgress } from '@/storage/progress';
import { useTheme } from '@/theme/useTheme';
import { PrivacyNote } from '@/components/ui/PrivacyNote';

/** « Collaborer en confiance » : les règles (FAQ, charte) puis les accords (Contrat-Minute). */
export default function CollabHub() {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  const c = t.collab;
  const { isQuestDone } = useProgress();
  const { agreements } = useAgreements();
  const { projectTypes } = useCollab();
  const insets = useSafeAreaInsets();

  return (
    <AdultGate>
      <ScrollView contentContainerStyle={{ padding: spacing.md, paddingBottom: insets.bottom + spacing.xl, gap: spacing.md }}>
        <AppText muted>{c.hubLead}</AppText>

        <AppText variant="overline" muted accessibilityRole="header">
          {c.rulesTitle}
        </AppText>
        <QuestRow n={1} title={c.faqTitle} lead={c.faqLead} href="/collab/faq" done={isQuestDone('faq-tfp')} xp={QUEST_XP['faq-tfp']} doneLabel={c.done} />
        <QuestRow n={2} title={c.charterTitle} lead={c.charterLead} href="/collab/charte" done={isQuestDone('charte-tfp')} xp={QUEST_XP['charte-tfp']} doneLabel={c.done} />

        <AppText variant="overline" muted accessibilityRole="header" style={{ marginTop: spacing.md }}>
          {c.agreementsTitle}
        </AppText>
        <Button label={c.newAgreement} icon="plus" onPress={() => router.push('/collab/accord')} />
        {!isQuestDone('premier-accord') && (
          <AppText variant="caption" muted style={{ textAlign: 'center' }}>
            {c.firstAgreementXp(QUEST_XP['premier-accord'])}
          </AppText>
        )}

        {agreements.length === 0 ? (
          <AppText muted style={{ textAlign: 'center', marginTop: spacing.sm }}>
            {c.noAgreements}
          </AppText>
        ) : (
          agreements.map((a) => {
            const signed = isSigned(a);
            return (
              <Pressable
                key={a.id}
                onPress={() => router.push(signed ? { pathname: '/collab/signer', params: { id: a.id } } : { pathname: '/collab/accord', params: { id: a.id } })}
                accessibilityRole="button"
                style={({ pressed }) => ({
                  padding: spacing.md,
                  borderRadius: radius.md,
                  borderWidth: 1,
                  borderColor: colors.border,
                  gap: 2,
                  opacity: pressed ? 0.7 : 1,
                })}
              >
                <AppText variant="overline" color={signed ? colors.success : colors.accentInk}>
                  {signed ? c.signed : c.draft}
                </AppText>
                <AppText variant="heading">
                  {projectTypes[a.projectType]} · {a.model || '…'} & {a.photographer || '…'}
                </AppText>
                <AppText variant="caption" muted>
                  {[a.date, a.place].filter(Boolean).join(' · ')}
                </AppText>
              </Pressable>
            );
          })
        )}

        <View style={{ marginTop: spacing.md }}>
          <PrivacyNote>{c.localNote}</PrivacyNote>
        </View>
      </ScrollView>
    </AdultGate>
  );
}
