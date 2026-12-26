import type { Part } from '../../core/machine.ts';
import type { Text } from '../../core/text.ts';
import { cite } from '../../sources.ts';
import type { FactId } from './facts.ts';

export const groups = {
  shafts: { fr: 'Les arbres', en: 'The shafts' },
  joints: { fr: 'Les joints', en: 'The joints' },
} as const satisfies Record<string, Text>;

type GroupId = keyof typeof groups;

export const parts = {
  'input-shaft': {
    name: { fr: 'Arbre d’entrée', en: 'Input shaft' },
    group: 'shafts',
    role: {
      text: {
        fr: 'Il arrive de la boîte de vitesses et tourne à vitesse constante. Sa fourche entraîne le premier croisillon.',
        en: 'It comes from the gearbox and turns at a constant speed. Its yoke drives the first cross.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3')],
    },
    facts: ['inputSpeed', 'bend'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-2 to 28-5'),
    simplification: {
      fr: 'Dans une voiture, une liaison coulissante laisse aussi l’ensemble changer de longueur. Elle n’est pas dessinée.',
      en: 'In a car, a slip joint also lets the assembly change length. It is not drawn.',
    },
    material: 'steel',
    explode: [-220, 0, 0],
  },
  'propeller-shaft': {
    name: { fr: 'Arbre de transmission', en: 'Propeller shaft' },
    group: 'shafts',
    role: {
      text: {
        fr: 'C’est un tube, bien plus résistant qu’un arbre plein de même masse. Ses deux fourches sont dans le même plan. Décalées d’un quart de tour, elles empêcheraient le second joint de corriger le premier.',
        en: 'A tube, much stronger than a solid shaft of the same weight. Its two yokes are in the same plane. A quarter of a turn apart, they would keep the second joint from correcting the first.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3'), cite('michaud-chailly-joints', 'p. 831')],
    },
    facts: ['lowestSpeed', 'highestSpeed', 'jointSpacing', 'tubeDiameter'],
    furtherReading: cite('michaud-chailly-joints', 'p. 829-831'),
    simplification: {
      fr: 'Il est bien plus court ici que dans une voiture, et incliné bien davantage, pour que le mouvement se voie.',
      en: 'It is much shorter here than in a car, and slanted much more, so that the motion can be seen.',
    },
    material: 'painted-steel',
    explode: [0, 0, 0],
  },
  'output-shaft': {
    name: { fr: 'Arbre de sortie', en: 'Output shaft' },
    group: 'shafts',
    role: {
      text: {
        fr: 'Il entraîne le pont arrière. Comme les deux joints ont le même angle, il retrouve à chaque instant la vitesse de l’arbre d’entrée.',
        en: 'It drives the rear axle. As both joints have the same angle, it is back at the speed of the input shaft at every moment.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 28-3'), cite('michaud-chailly-joints', 'p. 831')],
    },
    facts: ['inputSpeed', 'bend'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-2 to 28-5'),
    simplification: {
      fr: 'La bride qui le fixe au pont n’est pas dessinée.',
      en: 'The flange that fixes it to the axle is not drawn.',
    },
    material: 'steel',
    explode: [220, 0, 0],
  },
  'cross': {
    name: { fr: 'Croisillon', en: 'Cross (journal)' },
    group: 'joints',
    role: {
      text: {
        fr: 'Il relie les deux fourches, placées à angle droit. Chacune pivote sur un de ses axes, ce qui laisse passer la rotation malgré l’angle.',
        en: 'It joins the two yokes, set at right angles. Each pivots on one of its pins, which lets the rotation through despite the angle.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 28-2')],
    },
    facts: ['crossSpan'],
    furtherReading: cite('michaud-chailly-joints', 'p. 829'),
    simplification: {
      fr: 'Ses proportions sont estimées.',
      en: 'Its proportions are estimated.',
    },
    material: 'polished-steel',
    explode: [0, 130, 0],
  },
  'bearing-cup': {
    name: { fr: 'Cuvettes de roulement', en: 'Bearing cups' },
    group: 'joints',
    role: {
      text: {
        fr: 'Un roulement à chacun des quatre bouts du croisillon laisse les fourches pivoter.',
        en: 'A bearing at each of the four ends of the cross lets the yokes pivot.',
      },
      citations: [cite('us-army-tm-9-8000', 'p. 28-3')],
    },
    facts: ['crossSpan'],
    furtherReading: cite('us-army-tm-9-8000', 'p. 28-4'),
    simplification: {
      fr: 'Ce qui les retient dans les fourches n’est pas dessiné, leurs dimensions sont estimées. Leur couleur sert à les repérer.',
      en: 'What holds them in the yokes is not drawn, their dimensions are estimated. Their colour is there to make them stand out.',
    },
    material: 'brass',
    explode: [0, 240, 0],
  },
} as const satisfies Record<string, Part<FactId, GroupId>>;

export type PartId = keyof typeof parts;
