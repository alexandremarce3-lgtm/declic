import type { Sheet } from '@/content/types';

/** "How it works" lessons of the Advanced level. */
export const advanced: Sheet[] = [
  {
    id: 'histogramme',
    tier: 'avance',
    section: 'fondamentaux',
    title: 'Reading the histogram',
    summary: 'The true judge of exposure, more reliable than the screen.',
    glyph: '▁▃▅',
    minutes: 3,
    blocks: [
      {
        kind: 'text',
        body: 'The histogram is a graph: blacks on the left, mid-tones in the middle, whites on the right. The height shows how many pixels have that brightness.',
      },
      {
        kind: 'text',
        body: 'The camera screen often lies: too bright indoors, unreadable in the sun. The histogram doesn’t depend on the light around you.',
      },
      {
        kind: 'settings',
        title: 'Rules of thumb',
        items: [
          { label: 'Stuck to the right', value: 'Blown highlights', note: 'Details lost for good: compensate towards −' },
          { label: 'Stuck to the left', value: 'Crushed blacks', note: 'Compensate towards +, or accept deep shadows' },
          { label: 'Hump in the middle', value: 'Average scene', note: 'What the meter aims for' },
          { label: 'Two humps at the edges', value: 'High contrast', note: 'Backlight: you’ll have to choose' },
        ],
      },
      {
        kind: 'tip',
        body: 'There is no “good” histogram: a snow scene naturally sits to the right, a night scene to the left. What matters is not touching the edge on what you care about.',
      },
      { kind: 'related', sheets: ['mesure-lumiere', 'bracketing-hdr'], challenges: ['contre-jour'] },
    ],
  },
  {
    id: 'lumiere-naturelle',
    tier: 'avance',
    section: 'fondamentaux',
    title: 'Reading natural light',
    summary: 'Time, direction, softness: light makes the photo.',
    glyph: '☼',
    minutes: 4,
    blocks: [
      {
        kind: 'text',
        body: 'The same scene changes completely with the time of day. Light is described by three qualities: its colour (warm or cool), its direction, and its hardness.',
      },
      {
        kind: 'settings',
        title: 'Times of day',
        items: [
          { label: 'Golden hour', value: 'Warm and low', note: 'The hour after sunrise and before sunset' },
          { label: 'Blue hour', value: 'Cool and soft', note: 'Just before sunrise, just after sunset' },
          { label: 'Midday', value: 'Hard and vertical', note: 'Short, black shadows' },
          { label: 'Overcast sky', value: 'Soft and even', note: 'A giant diffuser, ideal for portraits' },
        ],
      },
      {
        kind: 'steps',
        title: 'Direction',
        items: [
          'From the front: few shadows, a flat but readable image.',
          'From the side: relief, textures, volumes. The sculptor’s light.',
          'From behind (backlight): silhouettes, glowing hair. Exposure needs correcting.',
        ],
      },
      { kind: 'tip', body: 'Before shooting, look at where the shadows fall. If they get in the way, walk around the subject instead of changing settings.' },
      { kind: 'related', sheets: ['portrait', 'paysage'], challenges: ['heure-doree', 'contre-jour'] },
    ],
  },
  {
    id: 'lumiere-portrait',
    tier: 'avance',
    section: 'fondamentaux',
    title: 'Shape a face with light',
    summary: 'Four 3D faces: move the light and watch the shadows.',
    glyph: '◐',
    minutes: 4,
    blocks: [
      {
        kind: 'text',
        body:
          'A lamp, a window or the sun: the position of the light is what shapes a face. Move the light around the model and watch the shadow of the nose: that is how you recognise each pattern.',
      },
      { kind: 'lighting' },
      {
        kind: 'steps',
        title: 'Try this in the studio',
        ordered: true,
        items: [
          'Start from the front, then turn one step at a time: the nose shadow grows and the face gains depth.',
          'At 60°, go from “eye level” to “above”: the Rembrandt triangle appears on the cheek.',
          'Turn on “Soft light”: the edges of the shadows become gradual.',
          'Add the reflector: the shadows get lighter without moving.',
        ],
      },
      {
        kind: 'settings',
        title: 'The same without a studio',
        items: [
          { label: 'Soft light', value: 'Window without direct sun', note: 'The larger and closer the light, the softer it is' },
          { label: 'Hard light', value: 'Sun, bare bulb', note: 'Crisp, contrasty shadows' },
          { label: 'Reflector', value: 'White wall, paper, light sheet', note: 'Place it on the shadow side' },
        ],
      },
      {
        kind: 'settings',
        title: 'Adapting to every skin tone',
        items: [
          { label: 'Light skin', value: 'Protect the highlights', note: 'Lower the exposure slightly if the forehead turns white' },
          { label: 'Dark skin', value: 'Expose for the face', note: 'Meter on the skin, not the background. When editing, keep its true colour' },
          { label: 'Two people', value: 'Give the darker skin a little more light', note: 'Place that person closer to the light' },
        ],
      },
      { kind: 'tip', label: 'On my phone', body: 'Place the person near a window, then ask them to turn their head slowly. It is like moving the lamp: stop them when you like the shadows.' },
      { kind: 'related', sheets: ['lumiere-naturelle', 'portrait', 'flash-appoint'], challenges: ['heure-doree', 'contre-jour'] },
    ],
  },
];
