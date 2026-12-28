import type { PartId } from './parts.ts';

export const COILS = ['phase-a', 'phase-b', 'phase-c'] as const satisfies readonly PartId[];
export const MAGNETS = ['large-magnets', 'small-magnets'] as const satisfies readonly PartId[];
export const REDUCTION = [
  'motor-pinion',
  'intermediate-wheel',
  'intermediate-shaft',
  'ring-gear',
] as const satisfies readonly PartId[];
const DIFFERENTIAL = [
  'ring-bolts',
  'differential-case',
  'cross-pin',
  'planet',
  'left-side-gear',
  'right-side-gear',
] as const satisfies readonly PartId[];

/** From the coils to both wheels of the car. When the car brakes, it goes the other way through the same parts. */
const path: readonly PartId[] = [
  ...COILS,
  'stator-core',
  ...MAGNETS,
  'rotor-core',
  'motor-shaft',
  ...REDUCTION,
  ...DIFFERENTIAL,
];

export function pathAt(): readonly PartId[] {
  return path;
}
