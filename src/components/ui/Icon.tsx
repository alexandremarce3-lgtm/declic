import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/theme/useTheme';

/**
 * Jeu d'icônes de l'interface : trait de 1,75 sur une grille de 24, bouts arrondis.
 * Remplace les emojis et symboles Unicode, dont le rendu change d'un téléphone à l'autre.
 * Décoratives par défaut : le texte voisin ou l'`accessibilityLabel` du bouton porte le sens.
 */
const SHAPES = {
  chevronRight: <Path d="M9 5l7 7-7 7" />,
  check: <Path d="M4.5 12.5l5 5L19.5 7" />,
  close: <Path d="M6 6l12 12M18 6L6 18" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  minus: <Path d="M5 12h14" />,
  arrowRight: <Path d="M4 12h15M13 6l6 6-6 6" />,
  external: <Path d="M8 16L17 7M9 7h8v8" />,
  lock: (
    <>
      <Rect x={5} y={10.5} width={14} height={10} rx={2.5} />
      <Path d="M8.5 10.5V8a3.5 3.5 0 017 0v2.5" />
    </>
  ),
  unlock: (
    <>
      <Rect x={5} y={10.5} width={14} height={10} rx={2.5} />
      <Path d="M8.5 10.5V8a3.5 3.5 0 016.8-1.2" />
    </>
  ),
  edit: <Path d="M4.5 19.5l1-4L15.8 5.2a2 2 0 012.9 0l.1.1a2 2 0 010 2.9L8.5 18.5l-4 1zM13.5 7.5l3 3" />,
  download: <Path d="M12 4v11M7 10.5l5 5 5-5M5 20h14" />,
  camera: (
    <>
      <Path d="M4 8.5A1.5 1.5 0 015.5 7h2.3l1.6-2.2h5.2L16.2 7h2.3A1.5 1.5 0 0120 8.5v9a1.5 1.5 0 01-1.5 1.5h-13A1.5 1.5 0 014 17.5z" />
      <Circle cx={12} cy={13} r={3.5} />
    </>
  ),
  aperture: (
    <>
      <Circle cx={12} cy={12} r={8.5} />
      <Path d="M12 3.5l3.2 8.2M20.2 9.6l-8.6 1.4M17.6 18.4l-5.4-6.8M8 19.6l3.4-8M3.8 10.6L12 12.4" />
    </>
  ),
  user: (
    <>
      <Circle cx={12} cy={8.5} r={3.5} />
      <Path d="M5 20a7 7 0 0114 0" />
    </>
  ),
  users: (
    <>
      <Circle cx={9} cy={9} r={3} />
      <Path d="M3.5 19a5.5 5.5 0 0111 0M15.5 6.2a3 3 0 010 5.6M17 19a5.5 5.5 0 00-1.8-4.1" />
    </>
  ),
  swap: <Path d="M5 9h13l-3.5-3.5M19 15H6l3.5 3.5" />,
  sparkle: <Path d="M12 3.5l1.9 5.1a2 2 0 001.2 1.2l5.1 1.9-5.1 1.9a2 2 0 00-1.2 1.2L12 20l-1.9-5.2a2 2 0 00-1.2-1.2L3.8 11.7l5.1-1.9a2 2 0 001.2-1.2z" />,
  star: <Path d="M12 4l2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z" />,
  trophy: <Path d="M8 4.5h8v5a4 4 0 01-8 0zM8 6.5H5a3 3 0 003 4M16 6.5h3a3 3 0 01-3 4M12 13.5v3.5M8.5 20h7M10 17h4v3h-4z" />,
  book: <Path d="M12 6.5C10 5 7 4.5 4.5 5v13c2.5-.5 5.5 0 7.5 1.5 2-1.5 5-2 7.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" />,
  image: (
    <>
      <Rect x={4} y={5} width={16} height={14} rx={2} />
      <Circle cx={9} cy={10} r={1.6} />
      <Path d="M4.5 17l4.5-4.5 3.5 3.5 2.5-2.5 4.5 4.5" />
    </>
  ),
  dice: (
    <>
      <Rect x={4.5} y={4.5} width={15} height={15} rx={3} />
      <Circle cx={9} cy={9} r={0.6} />
      <Circle cx={15} cy={15} r={0.6} />
      <Circle cx={12} cy={12} r={0.6} />
    </>
  ),
  shield: <Path d="M12 3.5l7 2.8v5.2c0 4.3-3 7.7-7 9-4-1.3-7-4.7-7-9V6.3zM9 12l2 2 4-4" />,
  alert: <Path d="M12 4.5L20.5 19h-17zM12 10v4M12 16.8v.2" />,
  // Symptômes SOS
  blur: <Path d="M4 9c2-1.6 4-1.6 6 0s4 1.6 6 0 3-1 4-.5M4 15c2-1.6 4-1.6 6 0s4 1.6 6 0 3-1 4-.5" />,
  dark: (
    <>
      <Circle cx={12} cy={12} r={8} />
      <Path d="M12 4a8 8 0 000 16z" fill="currentColor" />
    </>
  ),
  bright: (
    <>
      <Circle cx={12} cy={12} r={3.5} />
      <Path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" />
    </>
  ),
  grain: (
    <>
      <Circle cx={7} cy={7} r={0.7} />
      <Circle cx={13} cy={6} r={0.7} />
      <Circle cx={18} cy={9} r={0.7} />
      <Circle cx={9} cy={12} r={0.7} />
      <Circle cx={15} cy={13} r={0.7} />
      <Circle cx={6} cy={17} r={0.7} />
      <Circle cx={12} cy={18} r={0.7} />
      <Circle cx={18} cy={17} r={0.7} />
    </>
  ),
  flash: <Path d="M13 3.5L5.5 13.5H12l-1 7 7.5-10H12z" />,
  // Contrôles de sélection
  radio: <Circle cx={12} cy={12} r={8} />,
  radioOn: (
    <>
      <Circle cx={12} cy={12} r={8} />
      <Circle cx={12} cy={12} r={4} fill="currentColor" stroke="none" />
    </>
  ),
  checkbox: <Rect x={4.5} y={4.5} width={15} height={15} rx={3.5} />,
  checkboxOn: (
    <>
      <Rect x={4.5} y={4.5} width={15} height={15} rx={3.5} />
      <Path d="M8 12.2l2.7 2.7L16.2 9.4" strokeWidth={2.25} />
    </>
  ),
  diamond: <Path d="M12 4l8 8-8 8-8-8z" />,
} as const;

export type IconName = keyof typeof SHAPES;

export function Icon({ name, size = 22, color, strokeWidth = 1.75 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  const { colors } = useTheme();
  const c = color ?? colors.text;
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={c}
      color={c}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      {SHAPES[name]}
    </Svg>
  );
}
