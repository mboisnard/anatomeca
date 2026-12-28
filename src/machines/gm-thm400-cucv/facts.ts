import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const RATIOS = cite('us-army-tm-9-2320-280-34', 'p. 1-4');
const CLUTCH_PARTS = cite('us-army-tm-9-2320-289-34p', 'p. 73-1');
const GEAR_PARTS = cite('us-army-tm-9-2320-289-34p', 'p. 74-1');

function ratio<Value extends number>(value: Value) {
  return { value, unit: 'ratio', basis: 'published', citations: [RATIOS] } as const satisfies Fact;
}

/**
 * Only a specialist site gives the teeth, so they stay an estimate. Other counts close to these ones miss one of the
 * four ratios of the Army, or leave no room for four planets at equal distances.
 */
function teeth<Count extends number>(value: Count) {
  return {
    value,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'teethThatGiveTheRatios',
  } as const satisfies Fact;
}

/** Turns for one turn of the engine. A converter slips more or less at every moment: no document gives one value. */
function slipping<Value extends number>(value: Value, tolerance: number) {
  return { value, unit: 'ratio', basis: 'estimated', tolerance, reason: 'slipOfOneMoment' } as const satisfies Fact;
}

/** The front and the rear planetary set have the same teeth. */
export const facts = {
  firstRatio: ratio(2.48),
  secondRatio: ratio(1.48),
  thirdRatio: ratio(1),
  reverseRatio: ratio(2.08),
  sunTeeth: teeth(39),
  planetTeeth: teeth(21),
  ringTeeth: teeth(81),
  planets: { value: 4, unit: 'planets', basis: 'published', citations: [GEAR_PARTS] },
  forwardFacedPlates: { value: 5, unit: 'plates', basis: 'published', citations: [CLUTCH_PARTS] },
  directFacedPlates: { value: 5, unit: 'plates', basis: 'published', citations: [CLUTCH_PARTS] },
  intermediateFacedPlates: { value: 3, unit: 'plates', basis: 'published', citations: [CLUTCH_PARTS] },
  turbinePulling: slipping(0.6, 0.4),
  turbineCruising: slipping(0.95, 0.05),
  statorCruising: slipping(0.9, 0.1),
} as const satisfies Record<string, Fact>;
