import { Icon, type IconName } from '../ui/Icon';

/** Icône dessinée de chaque symptôme SOS (clé : `id` du contenu, identique dans toutes les langues). */
const ICONS: Record<string, IconName> = { floue: 'blur', sombre: 'dark', claire: 'bright', bruitee: 'grain' };

export function ProblemGlyph({ id, size, color }: { id: string; size: number; color: string }) {
  return <Icon name={ICONS[id] ?? 'alert'} size={size} color={color} />;
}
