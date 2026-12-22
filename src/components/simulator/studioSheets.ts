/** Planches du studio de lumière : [hauteur][douce ? 1 : 0][réflecteur ? 1 : 0]. Voir `lib/studio.ts`. */
import type { ImageSourcePropType } from 'react-native';

export const STUDIO_SHEETS: ImageSourcePropType[][][] = [
  [
    [require('../../../assets/studio/h0-dure-seule.webp'), require('../../../assets/studio/h0-dure-reflecteur.webp')],
    [require('../../../assets/studio/h0-douce-seule.webp'), require('../../../assets/studio/h0-douce-reflecteur.webp')],
  ],
  [
    [require('../../../assets/studio/h1-dure-seule.webp'), require('../../../assets/studio/h1-dure-reflecteur.webp')],
    [require('../../../assets/studio/h1-douce-seule.webp'), require('../../../assets/studio/h1-douce-reflecteur.webp')],
  ],
  [
    [require('../../../assets/studio/h2-dure-seule.webp'), require('../../../assets/studio/h2-dure-reflecteur.webp')],
    [require('../../../assets/studio/h2-douce-seule.webp'), require('../../../assets/studio/h2-douce-reflecteur.webp')],
  ],
  [
    [require('../../../assets/studio/h3-dure-seule.webp'), require('../../../assets/studio/h3-dure-reflecteur.webp')],
    [require('../../../assets/studio/h3-douce-seule.webp'), require('../../../assets/studio/h3-douce-reflecteur.webp')],
  ],
];
