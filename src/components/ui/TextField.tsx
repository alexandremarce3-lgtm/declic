import { TextInput, type TextInputProps } from 'react-native';
import { HIT, type as typeScale } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';

/** Champ de saisie du design system (une ligne, ou plusieurs avec `multiline`). */
export function TextField({ multiline, style, ...rest }: TextInputProps) {
  const { colors, spacing, radius } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textMuted}
      selectionColor={colors.accent}
      multiline={multiline}
      {...rest}
      style={[
        typeScale.body,
        {
          minHeight: multiline ? 88 : HIT,
          paddingHorizontal: spacing.md,
          paddingVertical: multiline ? spacing.sm + 4 : 0,
          borderRadius: radius.md,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          color: colors.text,
          textAlignVertical: multiline ? 'top' : 'center',
        },
        style,
      ]}
    />
  );
}

/** Intitulé de rubrique d'un formulaire (petites capitales). */
export function FieldLabel({ children, nativeID }: { children: string; nativeID?: string }) {
  const { spacing } = useTheme();
  return (
    <AppText variant="overline" muted nativeID={nativeID} style={{ marginTop: spacing.md }}>
      {children}
    </AppText>
  );
}
