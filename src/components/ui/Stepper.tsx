import { Pressable, View } from 'react-native';
import { HIT } from '@/theme/tokens';
import { useTheme } from '@/theme/useTheme';
import { AppText } from '../AppText';
import { Icon } from './Icon';

/** Valeur numérique réglée par − / +, bornée entre `min` et `max`. */
export function Stepper({
  value,
  onChange,
  min,
  max,
  step = 1,
  suffix,
}: {
  value: number;
  onChange: (n: number) => void;
  min: number;
  max: number;
  step?: number;
  suffix: string;
}) {
  const { colors, spacing } = useTheme();
  const btn = (d: number) => {
    const next = Math.min(max, Math.max(min, value + d));
    const disabled = next === value;
    return (
      <Pressable
        onPress={() => onChange(next)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={`${d > 0 ? '+' : '−'}${step} ${suffix}`}
        style={({ pressed }) => ({
          width: HIT,
          height: HIT,
          borderRadius: HIT / 2,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: colors.surfaceAlt,
          opacity: disabled ? 0.4 : pressed ? 0.7 : 1,
        })}
      >
        <Icon name={d > 0 ? 'plus' : 'minus'} size={20} color={colors.text} />
      </Pressable>
    );
  };
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      {btn(-step)}
      <AppText variant="heading" style={{ minWidth: 100, textAlign: 'center' }} accessibilityLiveRegion="polite">
        {value} {suffix}
      </AppText>
      {btn(step)}
    </View>
  );
}
