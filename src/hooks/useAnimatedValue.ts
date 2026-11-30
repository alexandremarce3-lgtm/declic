import { useState } from 'react';
import { Animated } from 'react-native';

/** Valeur animée créée une seule fois (équivalent de `useAnimatedValue`, aussi disponible sur le web). */
export function useAnimatedValue(initial: number): Animated.Value {
  const [value] = useState(() => new Animated.Value(initial));
  return value;
}
