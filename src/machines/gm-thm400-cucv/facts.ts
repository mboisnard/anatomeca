import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const RATIOS = cite('us-army-tm-9-2320-280-34', 'p. 1-4');
const CLUTCH_PARTS = cite('us-army-tm-9-2320-289-34p', 'p. 73-1');
const REPAIR = 'us-army-tm-9-2320-289-34';
const PLATES = cite('raybestos-transmission-parts', 'p. 170');
const STEEL_PLATES = cite('raybestos-transmission-parts', 'p. 170 and 171');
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

/** The maker of the plates lists them under the numbers that the Army gives. */
function plateSize<Value extends number>(value: Value, citation = PLATES) {
  return { value, unit: 'mm', basis: 'published', citations: [citation] } as const satisfies Fact;
}

function plateTeeth<Count extends number>(value: Count) {
  return { value, unit: 'teeth', basis: 'published', citations: [PLATES] } as const satisfies Fact;
}

function springs<Count extends number>(value: Count, citation = CLUTCH_PARTS) {
  return { value, unit: 'springs', basis: 'published', citations: [citation] } as const satisfies Fact;
}

/** The lengthwise section of the patent has no dimension. The plates that it shows give its scale. */
function measured<Value extends number>(value: Value, tolerance: number) {
  return { value, unit: 'mm', basis: 'estimated', tolerance, reason: 'measuredOnThePatent' } as const satisfies Fact;
}

/** The manual draws the controls in perspective: their order is known, not their dimensions. */
function placed<Value extends number>(value: Value, tolerance: number) {
  return { value, unit: 'mm', basis: 'estimated', tolerance, reason: 'seenInPerspective' } as const satisfies Fact;
}

function governorTeeth<Count extends number>(value: Count) {
  return { value, unit: 'teeth', basis: 'estimated', tolerance: 3, reason: 'seenInPerspective' } as const satisfies Fact;
}

function counted<Count extends number>(value: Count) {
  return {
    value,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'countedOnTheDrawings',
  } as const satisfies Fact;
}

function blades<Count extends number>(value: Count) {
  return {
    value,
    unit: 'blades',
    basis: 'estimated',
    tolerance: 8,
    reason: 'bladesOfAnotherConverter',
  } as const satisfies Fact;
}

/** The front and the rear planetary set have the same teeth. */
export const facts = {
  firstRatio: ratio(2.48),
  secondRatio: ratio(1.48),
  thirdRatio: ratio(1),
  reverseRatio: ratio(2.08),
  converterRatio: { value: 1.96, unit: 'ratio', basis: 'estimated', tolerance: 0.25, reason: 'converterOfAnotherTruck' },
  converterDiameter: measured(330, 10),
  pumpBlades: blades(31),
  turbineBlades: blades(29),
  statorBlades: blades(24),
  sunTeeth: teeth(39),
  planetTeeth: teeth(21),
  ringTeeth: teeth(81),
  planets: { value: 4, unit: 'planets', basis: 'published', citations: [GEAR_PARTS] },
  planetDistance: measured(39.1, 1),
  helix: { value: 20, unit: '°', basis: 'estimated', tolerance: 8, reason: 'leanOnTheDrawings' },
  planetNeedles: { value: 18, unit: 'needles', basis: 'published', citations: [cite(REPAIR, 'p. 5-117')] },
  forwardFacedPlates: facedPlates(5, 'p. 5-84'),
  directFacedPlates: facedPlates(5, 'p. 5-94'),
  intermediateFacedPlates: facedPlates(3, 'p. 5-102'),
  facedPlateDiameter: plateSize(149.7),
  facedPlateTeeth: plateTeeth(42),
  intermediatePlateDiameter: plateSize(166.6),
  intermediatePlateTeeth: plateTeeth(47),
  facedPlateThickness: plateSize(2.03),
  forwardSteelThickness: plateSize(1.96),
  forwardWavedThickness: plateSize(1.52, STEEL_PLATES),
  directSteelThickness: plateSize(2.34),
  intermediateSteelThickness: plateSize(2.51, STEEL_PLATES),
  intermediateWavedThickness: plateSize(1.75, STEEL_PLATES),
  steelPlateBore: plateSize(116),
  intermediateSteelBore: plateSize(126.9, STEEL_PLATES),
  forwardSprings: springs(16),
  directSprings: springs(14),
  intermediateSprings: springs(3, GEAR_PARTS),
  pistonTravel: measured(1.6, 0.6),
  forwardStop: measured(-24.5, 1),
  directStop: measured(-5.1, 1),
  intermediateStop: measured(54.2, 1),
  clutchSpringCircle: measured(82, 2),
  intermediateSpringCircle: measured(108.6, 2),
  forwardSpringSeat: measured(-20.3, 1),
  directSpringSeat: measured(-7.7, 1),
  intermediateSpringSeat: measured(73.6, 1),
  forwardSpringLength: measured(20.7, 1),
  directSpringLength: measured(20.1, 1),
  intermediateSpringLength: measured(17.9, 1),
  frontSetPlace: measured(146.3, 1),
  rearSetPlace: measured(182.9, 1),
  rearDrumDiameter: measured(146.3, 2),
  bandPlay: measured(0.7, 0.4),
  oilPumpModule: measured(2.7, 0.3),
  governorPlace: measured(253.6, 2),
  governorWormDiameter: measured(45.8, 2),
  governorModule: placed(1.26, 0.3),
  governorWormTeeth: governorTeeth(13),
  governorTeeth: governorTeeth(12),
  panDepth: placed(112, 10),
  valveDepth: placed(119, 10),
  manualValvePlace: placed(143, 15),
  firstSecondValvePlace: placed(93, 15),
  secondThirdValvePlace: placed(59, 15),
  shiftValveTravel: placed(7, 3),
  manualValveTravel: placed(9, 3),
  valveSpringSeat: placed(73.6, 15),
  valveSpringLength: placed(95, 15),
  servoPlace: placed(128.7, 10),
  servoSide: placed(80, 15),
  servoTravel: placed(3, 1.5),
  modulatorPlace: placed(-8, 15),
  modulatorDepth: placed(72, 15),
  oilPumpDriveTeeth: counted(26),
  oilPumpDrivenTeeth: { value: 30, unit: 'teeth', basis: 'estimated', tolerance: 6, reason: 'spacedOnTheDrawings' },
  turbinePulling: slipping(0.6, 0.4),
  turbineCruising: slipping(0.95, 0.05),
  statorCruising: slipping(0.8, 0.2),
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
