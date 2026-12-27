import type { Fact } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const RATIOS = cite('renault-jh-manual', 'p. 21-4');

function teeth<Count extends number>(value: Count) {
  return { value, unit: 'teeth', basis: 'published', citations: [RATIOS] } as const satisfies Fact;
}

const BEARINGS = cite('ntn-snr-gearbox-bearings', 'p. 48');

function bearing<Size extends number>(value: Size) {
  return { value, unit: 'mm', basis: 'published', citations: [BEARINGS] } as const satisfies Fact;
}

/** Turns of the driving wheel for one turn of the driven one. */
function ratio(driving: number, driven: number) {
  return {
    value: Math.round((100 * driven) / driving) / 100,
    unit: 'ratio',
    basis: 'derived',
    method: 'teethRatio',
    citations: [RATIOS],
  } as const satisfies Fact;
}

/**
 * Read on the section of p. 21-1. Its scale comes from the size of the bearings, which agree within 5%: the longer the
 * distance, the wider the tolerance.
 */
function measured<Size extends number>(value: Size, tolerance: number) {
  return { value, unit: 'mm', basis: 'estimated', tolerance, reason: 'measuredOnSection' } as const satisfies Fact;
}

/** Both distances of the sliding wheel go together: it has to reach the teeth of the two other wheels. */
function meshing<Size extends number>(value: Size) {
  return { value, unit: 'mm', basis: 'estimated', tolerance: 3, reason: 'chosenToMesh' } as const satisfies Fact;
}

/** The primary shaft turns with the clutch, the secondary shaft with the wheels of the car. */
export const facts = {
  firstRatio: ratio(11, 37),
  fifthRatio: ratio(41, 31),
  finalRatio: ratio(15, 56),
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
  idlerTeeth: {
    value: 27,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'countedOnDrawing',
  },
  sideGearTeeth: {
    value: 14,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 3,
    reason: 'coneOnSection',
  },
  planetTeeth: {
    value: 10,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'coneOnSection',
  },
  shaftDistance: measured(66, 2),
  differentialDistance: measured(116, 3),
  idlerToPrimary: meshing(44.65),
  idlerToSecondary: meshing(77.55),
  /** Along the shafts, from the middle of the shafts to the middle of each part. */
  firstSecondHub: measured(24.1, 1),
  thirdFourthHub: measured(-57.6, 2),
  fifthHub: measured(-158.1, 4),
  shaftBearings: measured(-107.3, 3),
  crossPin: measured(164.4, 4),
  sleeveTravel: measured(7.5, 1),
  /** Where the ring stops a sleeve until the speeds match. */
  blockedTravel: {
    value: 1.9,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.5,
    reason: 'tooSmallOnSection',
  },
  /** From the ring to its cone. */
  ringTravel: {
    value: 0.5,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 0.3,
    reason: 'tooSmallOnSection',
  },
  idlerTravel: measured(24, 3),
  shaftBearingBore: bearing(25),
  shaftBearingDiameter: bearing(59),
  shaftBearingWidth: bearing(17.5),
  rollerBearingBore: bearing(34),
  rollerBearingDiameter: bearing(51),
  largeBearingBore: bearing(100),
  largeBearingDiameter: bearing(130),
  largeBearingWidth: bearing(15.3),
  smallBearingBore: bearing(40),
  smallBearingDiameter: bearing(68),
  smallBearingWidth: bearing(15),
  helix: {
    value: 30,
    unit: '°',
    basis: 'estimated',
    tolerance: 5,
    reason: 'readOnDrawing',
  },
  /** Below the horizontal, from the primary shaft to the secondary shaft. */
  shaftSlope: {
    value: 40,
    unit: '°',
    basis: 'estimated',
    tolerance: 15,
    reason: 'readOnDrawing',
  },
  /** Below the horizontal, from the secondary shaft to the differential. */
  differentialSlope: {
    value: 33,
    unit: '°',
    basis: 'estimated',
    tolerance: 15,
    reason: 'readOnDrawing',
  },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
