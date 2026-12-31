import type { Fact, FactTable } from '../../core/fact.ts';
import type { Citation } from '../../core/source.ts';
import { cite } from '../../sources.ts';

/** The form of 1959, for the first cars. */
const ENGINE = cite('fia-1047', 'p. 3');
const MANIFOLDS = cite('fia-1047', 'p. 4');
const TRANSMISSION = cite('fia-1047', 'p. 5');
const FLUIDS = cite('fia-1047', 'p. 6');
/** The form of 1966, for the same engine. It declares other masses, and less lift by 0.1 mm. */
const LATER_VALVES = cite('fia-5026', 'p. 9');
const LATER_CAMS = cite('fia-5026', 'p. 10');

/** In millimetres. */
function size<Size extends number>(value: Size, citation: Citation) {
  return { value, unit: 'mm', basis: 'published', citations: [citation] } as const satisfies Fact;
}

function angle<Angle extends number>(value: Angle) {
  return { value, unit: '°', basis: 'published', citations: [ENGINE] } as const satisfies Fact;
}

function mass<Mass extends number>(value: Mass) {
  return { value, unit: 'g', basis: 'published', citations: [ENGINE] } as const satisfies Fact;
}

/** Read on photos, whose scale comes from the published sizes. */
function measured<Reason extends string>(value: number, tolerance: number, reason: Reason, unit: 'mm' | '°' = 'mm') {
  return { value, unit, basis: 'estimated', tolerance, reason } as const satisfies Fact;
}

function teeth<Reason extends string>(value: number, tolerance: number, reason: Reason) {
  return { value, unit: 'teeth', basis: 'estimated', tolerance, reason } as const satisfies Fact;
}

/** The 848 cm³ engine of the Austin Seven and of the Morris Mini-Minor of 1959. */
export const facts = {
  displacement: { value: 848, unit: 'cm³', basis: 'published', citations: [ENGINE] },
  /** 34 brake horsepower. */
  power: { value: 25.4, unit: 'kW', basis: 'derived', method: 'unitsConverted', citations: [LATER_CAMS] },
  powerSpeed: { value: 5500, unit: 'rpm', basis: 'published', citations: [LATER_CAMS] },
  /** 44 pound-feet. */
  torque: { value: 59.7, unit: 'Nm', basis: 'derived', method: 'unitsConverted', citations: [LATER_CAMS] },
  torqueSpeed: { value: 2900, unit: 'rpm', basis: 'published', citations: [LATER_CAMS] },
  compressionRatio: { value: 8.3, unit: 'ratio', basis: 'published', citations: [ENGINE] },
  chamberVolume: { value: 24.5, unit: 'cm³', basis: 'published', citations: [ENGINE] },
  oilVolume: { value: 5000, unit: 'cm³', basis: 'published', citations: [FLUIDS] },
  coolantVolume: { value: 3000, unit: 'cm³', basis: 'published', citations: [FLUIDS] },

  bore: size(62.94, ENGINE),
  stroke: size(68.26, ENGINE),
  /** The form of the MG Metro gives it. The rods of the whole family of engines have the same length. */
  rodLength: {
    value: 146.05,
    unit: 'mm',
    basis: 'derived',
    method: 'rodOfTheFamily',
    citations: [cite('fia-5079', 'p. 3'), cite('motor-sport-1964-05', 'p. 35')],
  },
  pistonPinToCrown: size(38, ENGINE),
  /** From the axis of the crankshaft to the joint face of the head. */
  blockHeight: size(218.4, ENGINE),
  /** Of the bearings, a little wider than the shaft that turns in them. */
  mainBearingDiameter: size(44.5, ENGINE),
  bigEndBearingDiameter: size(41.33, ENGINE),
  /** Of two sister engines, of 948 and 998 cm³. */
  gasketThickness: measured(0.8, 0.2, 'gasketOfTheSisters'),
  flywheelMass: mass(7030),
  crankshaftMass: mass(8500),
  rodMass: mass(820),
  /** With its rings. The form weighs the pin on a line of its own. */
  pistonMass: mass(271),
  pistonPinMass: mass(122),

  /**
   * Between cylinders 1 and 2, and between 3 and 4, which touch each other. An engine of 64.58 mm of bore keeps this
   * spacing and has 6.5 mm of metal left between its bores.
   */
  pairSpacing: {
    value: 71.08,
    unit: 'mm',
    basis: 'derived',
    method: 'metalBetweenTheBores',
    citations: [cite('motor-sport-1964-05', 'p. 35')],
  },
  /** Between cylinders 2 and 3, where the coolant passes. */
  middleSpacing: measured(80.8, 1.5, 'cutEngine'),

  inletDiameter: size(27.8, ENGINE),
  exhaustDiameter: size(25.4, ENGINE),
  inletSeatDiameter: size(24.6, ENGINE),
  exhaustSeatDiameter: size(23.06, ENGINE),
  /** The same for both kinds, in the later engines of the family. */
  valveLength: measured(90.6, 1, 'valvesOfTheMetro'),
  stemDiameter: measured(7.1, 0.25, 'valvesOfTheMetro'),
  /** From the middle of the engine, along the crankshaft: for the outer cylinders, then for the inner ones. */
  outerExhaustValve: measured(131, 2, 'headOnTwoPhotos'),
  outerInletValve: measured(97, 1.5, 'headOnTwoPhotos'),
  innerInletValve: measured(55.5, 1.5, 'headOnTwoPhotos'),
  innerExhaustValve: measured(22, 1.5, 'headOnTwoPhotos'),
  /** From the axis of the cylinders towards the manifolds: the valves stand upright, in one row. */
  valveOffset: measured(5.2, 2, 'headOnTwoPhotos'),
  /** From the joint face up to the face of a closed valve. */
  valveFaceHeight: measured(9.5, 1.5, 'cutEngine'),

  valveLift: size(7.24, ENGINE),
  /** With this clearance, the form of 1959 measures the timing. */
  timingClearance: size(0.48, ENGINE),
  /** The form of 1966 gives it for a cold engine. */
  valveClearance: measured(0.3, 0.05, 'clearanceOf1966'),
  inletOpens: angle(5),
  inletCloses: angle(45),
  exhaustOpens: angle(40),
  exhaustCloses: angle(10),

  camBaseRadius: size(14.53, LATER_CAMS),
  /** From the axis of the camshaft to the end of a lobe. */
  camReach: size(20.57, LATER_CAMS),
  camNose: measured(4.5, 1, 'lobeFittedToTheTiming'),
  camFlank: measured(34, 5, 'lobeFittedToTheTiming'),
  rockerRatio: {
    value: 1.25,
    unit: 'ratio',
    basis: 'derived',
    method: 'liftsCompared',
    citations: [ENGINE, LATER_VALVES, LATER_CAMS],
  },
  /** From the joint face up to the axis of the shaft on which the rockers turn. */
  rockerShaftHeight: measured(95, 3, 'cutEngine'),
  /** From the axis of the cylinders towards the manifolds. Here, the valve opens as far as the form declares. */
  rockerShaftOffset: measured(35.3, 2, 'shaftSetByTheLift'),
  /** The ball of the adjusting screw, in the rod: from the joint face, then from the axis of the cylinders. */
  rodEndHeight: measured(95, 5, 'cutEngine'),
  rodEndOffset: measured(60.4, 3, 'rodsThroughTheHead'),
  /** Of the end of the rocker that slides on the valve. */
  rockerTipRadius: measured(6, 2, 'usualRocker'),

  camshaftHeight: measured(94, 8, 'chainAndItsCover'),
  camshaftOffset: measured(68, 8, 'chainAndItsCover'),
  /** From the axis of the camshaft to the ball of the rod, when the valve is closed. */
  tappetSeat: measured(23, 5, 'insideOfTheTappet'),
  crankshaftSprocketTeeth: teeth(18, 2, 'sprocketInItsCover'),
  camshaftSprocketTeeth: teeth(36, 4, 'sprocketInItsCover'),
  /** From one pin of the chain to the next. */
  chainPitch: measured(9.525, 0.3, 'rollersOfTheChain'),

  /** On the crankshaft, but turned by the clutch only: it carries the drive to the gears under it. */
  primaryGearTeeth: teeth(24, 1, 'partsSellerOnly'),
  /** Between the two others, so that the gearbox turns the same way as the engine. */
  idlerGearTeeth: teeth(31, 1, 'partsSellerOnly'),
  /** As many as the primary gear: the form of the MG Metro says 1 to 1. */
  inputGearTeeth: teeth(24, 1, 'partsSellerOnly'),
  primaryToIdler: measured(83, 5, 'cutEngine'),
  /** Of the input shaft around the idler, from the bottom towards the differential, at the rear of the car. */
  inputGearAngle: measured(37, 10, 'openGearbox', '°'),

  clutchDiameter: size(181, TRANSMISSION),
  /** At its flange. A piston narrows its throat. */
  carburettorOutlet: size(31.75, ENGINE),
  inletPortDiameter: size(26.98, MANIFOLDS),
  exhaustOutletDiameter: size(28.57, MANIFOLDS),
} as const satisfies Record<string, Fact>;

/**
 * Cylinder and crankshaft angle (°) when it fires. Cylinder 1 is next to the chain. Counted from the other end, the
 * order would be the same.
 */
export const firing = {
  citations: [ENGINE],
  points: [[1, 0], [3, 180], [4, 360], [2, 540]],
} as const satisfies FactTable;
