import { Pressable } from 'react-native';
import { HIT } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { Icon } from './Icon';

type Tone = 'primary' | 'danger' | 'ink';

/**
 * Pastille sélectionnable.
 * - `checkbox` (défaut) : choix multiple, coche affichée quand elle est active ;
 * - `tab` : onglet d'un groupe, sans coche.
 * Ton : olive (primary), brique pour un choix sensible (danger), encre pour les onglets secondaires (ink).
 */
export function Chip({
  label,
  on,
  onPress,
  tone = 'primary',
  role = 'checkbox',
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  tone?: Tone;
  role?: 'checkbox' | 'tab';
}) {
  const { colors, spacing, radius } = useTheme();
  const fill = { primary: colors.primary, danger: colors.danger, ink: colors.text }[tone];
  const ink = { primary: colors.onPrimary, danger: colors.onDanger, ink: colors.bg }[tone];
  const fg = on ? ink : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={role}
      accessibilityState={role === 'tab' ? { selected: on } : { checked: on }}
      hitSlop={4}
      style={({ pressed }) => ({
        minHeight: HIT - 8,
        paddingHorizontal: spacing.md,
        borderRadius: radius.pill,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        backgroundColor: on ? fill : colors.surfaceAlt,
        opacity: pressed ? 0.75 : 1,
      })}
    >
      {on && role === 'checkbox' ? <Icon name="check" size={14} color={fg} strokeWidth={2.5} /> : null}
      <AppText variant="caption" color={fg}>
        {label}
      </AppText>
    </Pressable>
  );
}
