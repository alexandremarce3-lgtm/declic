import { View } from 'react-native';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { Icon } from './Icon';

/** Rappel « reste sur votre téléphone », précédé d'un cadenas. */
export function PrivacyNote({ children }: { children: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
      <View style={{ paddingTop: 1 }}>
        <Icon name="lock" size={14} color={colors.textMuted} />
      </View>
      <AppText variant="caption" muted style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}
