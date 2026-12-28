import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const RATIOS = cite('us-army-tm-9-2320-280-34', 'p. 1-4');
const CLUTCH_PARTS = cite('us-army-tm-9-2320-289-34p', 'p. 73-1');
const REPAIR = 'us-army-tm-9-2320-289-34';
const GEAR_PARTS = cite('us-army-tm-9-2320-289-34p', 'p. 74-1');

/** Published for the same model of gearbox in another truck of the Army, the HMMWV. */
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

/** The list of parts gives how many, the repair manual shows that they are the faced ones. */
function facedPlates<Count extends number>(value: Count, page: string) {
  return { value, unit: 'plates', basis: 'published', citations: [CLUTCH_PARTS, cite(REPAIR, page)] } as const satisfies Fact;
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
  forwardFacedPlates: facedPlates(5, 'p. 5-84'),
  directFacedPlates: facedPlates(5, 'p. 5-94'),
  intermediateFacedPlates: facedPlates(3, 'p. 5-102'),
  turbinePulling: slipping(0.6, 0.4),
  turbineCruising: slipping(0.95, 0.05),
  statorCruising: slipping(0.8, 0.2),
} as const satisfies Record<string, Fact>;
