import type { ReactNode } from 'react';
import { View, type ViewStyle } from 'react-native';
import { useTheme } from '@/theme/useTheme';

/** Carte du design system : surface, filet, coins arrondis. */
export function Card({ children, style }: { children: ReactNode; style?: ViewStyle }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={[{ padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border, gap: spacing.md }, style]}>
      {children}
    </View>
  );
}
