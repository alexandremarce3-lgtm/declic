import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { HIT } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { Icon } from './Icon';

/** Groupe de lignes sur une carte, séparées par un filet (réglages, liens, mentions). */
export function ListGroup({ children }: { children: ReactNode }) {
  const { colors, radius } = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={{ borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface, overflow: 'hidden' }}>
      {rows.map((row, i) => (
        <Fragment key={row.key ?? i}>
          {i > 0 && <View style={{ height: 1, backgroundColor: colors.border }} />}
          {row}
        </Fragment>
      ))}
    </View>
  );
}

/** Ligne cliquable : lien externe (flèche ↗), action ou navigation (chevron). */
export function ListRow({
  label,
  sub,
  onPress,
  danger,
  external,
}: {
  label: string;
  sub?: string;
  onPress: () => void;
  danger?: boolean;
  external?: boolean;
}) {
  const { colors, spacing } = useTheme();
  const tint = danger ? colors.dangerInk : external ? colors.accentInk : colors.text;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole={external ? 'link' : 'button'}
      style={({ pressed }) => ({
        minHeight: HIT,
        paddingHorizontal: spacing.md,
        paddingVertical: spacing.sm,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        backgroundColor: pressed ? colors.surfaceAlt : 'transparent',
      })}
    >
      <View style={{ flex: 1 }}>
        <AppText color={tint}>{label}</AppText>
        {sub ? (
          <AppText variant="caption" muted>
            {sub}
          </AppText>
        ) : null}
      </View>
      <Icon name={external ? 'external' : 'chevronRight'} size={18} color={external ? tint : colors.textMuted} />
    </Pressable>
  );
}
