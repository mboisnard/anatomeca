import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const RATIOS = cite('renault-jh-manual', 'p. 21-4');

function teeth<Count extends number>(value: Count) {
  return { value, unit: 'teeth', basis: 'published', citations: [RATIOS] } as const satisfies Fact;
}

/** The primary shaft turns with the clutch, the secondary shaft with the wheels of the car. */
export const facts = {
  firstPrimaryTeeth: teeth(11),
  firstSecondaryTeeth: teeth(37),
  secondPrimaryTeeth: teeth(22),
  secondSecondaryTeeth: teeth(41),
  thirdPrimaryTeeth: teeth(28),
  thirdSecondaryTeeth: teeth(37),
  fourthPrimaryTeeth: teeth(30),
  fourthSecondaryTeeth: teeth(29),
  fifthPrimaryTeeth: teeth(41),
  fifthSecondaryTeeth: teeth(31),
  reversePrimaryTeeth: teeth(11),
  reverseSecondaryTeeth: teeth(39),
  outputPinionTeeth: teeth(15),
  differentialRingTeeth: teeth(56),
  /** Those that a sleeve grips, on each free wheel. */
  dogTeeth: {
    value: 36,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 9,
    reason: 'countedOnDrawing',
  },
} as const satisfies Record<string, Fact>;
