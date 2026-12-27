import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const OPERATION = cite('us-army-tm-9-8000', 'p. 28-2');

export const facts = {
  bend: {
    value: 30,
    unit: '°',
    basis: 'published',
    citations: [OPERATION],
  },
  inputSpeed: {
    value: 1000,
    unit: 'rpm',
    basis: 'published',
    citations: [OPERATION],
  },
  lowestSpeed: {
    value: 866,
    unit: 'rpm',
    basis: 'published',
    citations: [OPERATION],
  },
  highestSpeed: {
    value: 1155,
    unit: 'rpm',
    basis: 'published',
    citations: [OPERATION],
  },
  jointSpacing: {
    value: 340,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 200,
    reason: 'noDimension',
  },
  crossSpan: {
    value: 92,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 30,
    reason: 'noDimension',
  },
  tubeDiameter: {
    value: 64,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 20,
    reason: 'noDimension',
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
