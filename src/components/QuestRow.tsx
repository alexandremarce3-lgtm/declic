import { router, type Href } from 'expo-router';
import { Pressable, View } from 'react-native';
import { useI18n } from '@/i18n';
import { HIT } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from './AppText';
import { Icon } from './ui/Icon';

/**
 * Étape d'un parcours (quête) : pastille (numéro, coche ou cadenas), titre, résumé, XP à gagner.
 * Utilisée par « Collaborer en confiance » et le « Parcours Modèle ».
 */
export function QuestRow({
  title,
  lead,
  href,
  done,
  xp,
  n,
  locked,
  doneLabel,
}: {
  title: string;
  lead: string;
  href: Href;
  done: boolean;
  xp: number;
  /** Numéro d'étape ; sans numéro, un rond vide */
  n?: number;
  /** Réservé aux majeurs : visible, mais estompé */
  locked?: boolean;
  doneLabel: string;
}) {
  const { colors, spacing, radius } = useTheme();
  const { t } = useI18n();
  return (
    <Pressable
      onPress={() => router.push(href)}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${lead}${done ? `. ${doneLabel}` : ''}`}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: HIT + spacing.lg,
        padding: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: done ? colors.success : colors.border,
        opacity: pressed ? 0.7 : locked ? 0.6 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: done ? colors.primary : colors.surfaceAlt,
        }}
      >
        {done ? (
          <Icon name="check" size={18} color={colors.onPrimary} strokeWidth={2.25} />
        ) : locked ? (
          <Icon name="lock" size={16} color={colors.textMuted} />
        ) : n ? (
          <AppText variant="heading">{n}</AppText>
        ) : (
          <Icon name="radio" size={16} color={colors.textMuted} />
        )}
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="heading">{title}</AppText>
        <AppText variant="caption" muted>
          {lead}
        </AppText>
      </View>
      {done ? (
        <Icon name="check" size={18} color={colors.success} strokeWidth={2.25} />
      ) : (
        <AppText variant="mono" color={colors.accentInk}>
          {t.xp.gain(xp)}
        </AppText>
      )}
    </Pressable>
  );
}
