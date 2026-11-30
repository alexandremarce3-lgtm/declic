import { AppText } from '../AppText';
import { Icon, type IconName } from '../ui/Icon';

/** Icône dessinée par symptôme ; un symptôme ajouté sans icône garde le glyphe de son contenu. */
const ICONS: Record<string, IconName> = { floue: 'blur', sombre: 'dark', claire: 'bright', bruitee: 'grain' };

export function ProblemGlyph({ id, glyph, size, color }: { id: string; glyph: string; size: number; color: string }) {
  const icon = ICONS[id];
  if (icon) return <Icon name={icon} size={size} color={color} />;
  return (
    <AppText variant={size > 18 ? 'title' : 'caption'} color={color}>
      {glyph}
    </AppText>
  );
}
