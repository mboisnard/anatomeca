import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const OPERATION = cite('us-army-tm-9-8000', 'p. 28-2');

const NO_DIMENSION = {
  fr: 'Le manuel décrit le principe, sans dimension. Choisie pour que les pièces s’assemblent et tournent sans se toucher.',
  en: 'The manual describes the principle, without a dimension. Chosen so that the parts fit and turn without touching.',
};

export const facts = {
  bend: {
    label: { fr: 'Angle entre deux arbres qui se suivent', en: 'Angle between two shafts in a row' },
    value: 30,
    unit: '°',
    basis: 'published',
    citations: [OPERATION],
  },
  inputSpeed: {
    label: { fr: 'Vitesse de l’arbre d’entrée', en: 'Speed of the input shaft' },
    value: 1000,
    unit: 'rpm',
    basis: 'published',
    citations: [OPERATION],
  },
  lowestSpeed: {
    label: { fr: 'Vitesse la plus basse de l’arbre de transmission', en: 'Lowest speed of the propeller shaft' },
    value: 866,
    unit: 'rpm',
    basis: 'published',
    citations: [OPERATION],
  },
  highestSpeed: {
    label: { fr: 'Vitesse la plus haute de l’arbre de transmission', en: 'Highest speed of the propeller shaft' },
    value: 1155,
    unit: 'rpm',
    basis: 'published',
    citations: [OPERATION],
  },
  jointSpacing: {
    label: { fr: 'Distance entre les deux joints', en: 'Distance between the two joints' },
    value: 340,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 200,
    reason: NO_DIMENSION,
  },
  crossSpan: {
    label: { fr: 'Distance entre les bouts de deux cuvettes opposées', en: 'Distance across two opposite bearing cups' },
    value: 92,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 30,
    reason: NO_DIMENSION,
  },
  tubeDiameter: {
    label: { fr: 'Diamètre du tube', en: 'Diameter of the tube' },
    value: 64,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 20,
    reason: NO_DIMENSION,
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
