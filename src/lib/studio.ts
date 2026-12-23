/**
 * Studio de lumière : position de la source autour du buste, et nom du schéma obtenu.
 * Les images sont calculées à l'avance par `scripts/studio/buste.c` : une planche par
 * modèle × hauteur × qualité × réflecteur, 13 vues par planche (0° = face, 180° = derrière, pas de 15°).
 * Seul le côté droit est calculé : le buste étant symétrique, le gauche est son miroir.
 */
/** Modèles, dans l'ordre des planches (textes : `t.lighting.models`) */
export const MODELS = ['square', 'oval', 'round', 'long'] as const;
export type ModelId = (typeof MODELS)[number];

export const STEP = 15;
export const VIEWS = 13;
export const SHEET_COLS = 5;
export const SHEET_ROWS = 3;

/** Hauteur de la source, en degrés au-dessus des yeux (ordre des planches) */
export const HEIGHTS = [-35, 0, 35, 60] as const;

/** Crans du curseur : de −180° (derrière, par la gauche) à +180° (derrière, par la droite) */
export const ANGLE_COUNT = (VIEWS - 1) * 2 + 1;
export const angleAt = (index: number) => (index - (VIEWS - 1)) * STEP;
export const angleIndex = (angle: number) => angle / STEP + VIEWS - 1;

export type LightPattern = 'below' | 'flat' | 'butterfly' | 'loop' | 'threeQuarter' | 'rembrandt' | 'split' | 'rim' | 'back';

export function lightPattern(angle: number, height: number): LightPattern {
  const a = Math.abs(angle);
  if (a >= 165) return 'back';
  if (a >= 110) return 'rim';
  if (height < 0) return 'below';
  if (a >= 70) return 'split';
  if (height < 35) return a <= 15 ? 'flat' : 'threeQuarter';
  if (a <= 15) return 'butterfly';
  // Vérifié sur les images : sur ce buste, l'ombre du nez ne rejoint celle de la joue qu'à 60°
  return a <= 45 ? 'loop' : 'rembrandt';
}

/** Schémas classiques proposés en raccourci (angle, index de hauteur) */
export const PRESETS = [
  { id: 'butterfly', angle: 0, height: 2 },
  { id: 'loop', angle: 30, height: 2 },
  { id: 'rembrandt', angle: 60, height: 2 },
  { id: 'split', angle: 90, height: 1 },
  { id: 'rim', angle: 135, height: 2 },
] as const satisfies readonly { id: LightPattern; angle: number; height: number }[];
