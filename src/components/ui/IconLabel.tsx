import { View } from 'react-native';
import type { type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { Icon, type IconName } from './Icon';

/** Petit libellé précédé d'une icône de la même couleur (cadenas, crayon, éclair…). */
export function IconLabel({
  icon,
  color,
  children,
  variant = 'caption',
  iconSize = 14,
}: {
  icon: IconName;
  color: string;
  children: string;
  variant?: keyof typeof typeScale;
  iconSize?: number;
}) {
  const { spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
      <Icon name={icon} size={iconSize} color={color} />
      <AppText variant={variant} color={color} style={{ flexShrink: 1 }}>
        {children}
      </AppText>
    </View>
  );
}
