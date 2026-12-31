import type { Fact, FactTable } from '../../core/fact.ts';
import type { Citation } from '../../core/source.ts';
import { cite } from '../../sources.ts';

/** The form has two parts, each with its own numbers of pages. */
const BOTTOM_END = cite('fia-5313', 'group A, p. 3');
const INLET = cite('fia-5313', 'group A, p. 4');
const EXHAUST = cite('fia-5313', 'group A, p. 5');
const PORTS = cite('fia-5313', 'group A, p. 14');
const SIZES = cite('fia-5313', 'group N, p. 2');
const CAMS = cite('fia-5313', 'group N, p. 3');
const SPRINGS = cite('fia-5313', 'group N, p. 4');
const FLUIDS = cite('fia-5313', 'group N, p. 5');

/** In millimetres. */
function size<Size extends number>(value: Size, citation: Citation) {
  return { value, unit: 'mm', basis: 'published', citations: [citation] } as const satisfies Fact;
}

function angle<Angle extends number>(value: Angle) {
  return { value, unit: '°', basis: 'published', citations: [CAMS] } as const satisfies Fact;
}

/** The form gives the least that a part may weigh. */
function leastMass<Mass extends number>(value: Mass, citation: Citation) {
  return { value, unit: 'g', basis: 'published', citations: [citation] } as const satisfies Fact;
}

/** Read on photos, whose scale comes from the published sizes. */
function measured<Reason extends string>(value: number, tolerance: number, reason: Reason, unit: 'mm' | '°' = 'mm') {
  return { value, unit, basis: 'estimated', tolerance, reason } as const satisfies Fact;
}

/** Counted on photos of an engine of the same type. */
function counted<Reason extends string>(value: number, reason: Reason, unit: 'teeth' | 'links' = 'teeth') {
  return { value, unit, basis: 'estimated', tolerance: 1, reason } as const satisfies Fact;
}

/**
 * The 1108 cm³ engine of the Renault 4 GTL, car type 1128. The form limits what a racing car may have: it gives the
 * least height of the block and of the head and the least volume of the chamber, and the largest valves and crankpins.
 */
export const facts = {
  displacement: { value: 1108, unit: 'cm³', basis: 'published', citations: [cite('fia-5313', 'group A, p. 2')] },
  /** 34 metric horsepower and 7.6 mkg. */
  power: { value: 25, unit: 'kW', basis: 'estimated', tolerance: 1, reason: 'enthusiastsOnly' },
  torque: { value: 75, unit: 'Nm', basis: 'estimated', tolerance: 2, reason: 'enthusiastsOnly' },
  /** The most that the form allows. */
  compressionRatio: { value: 9.5, unit: 'ratio', basis: 'published', citations: [SIZES] },
  chamberVolume: { value: 32.5, unit: 'cm³', basis: 'published', citations: [SIZES] },
  headVolume: { value: 27.8, unit: 'cm³', basis: 'published', citations: [SIZES] },
  coolantVolume: { value: 6300, unit: 'cm³', basis: 'published', citations: [FLUIDS] },
  oilVolume: { value: 3250, unit: 'cm³', basis: 'published', citations: [FLUIDS] },

  bore: size(70, BOTTOM_END),
  stroke: size(72, BOTTOM_END),
  rodLength: size(128, BOTTOM_END),
  bigEndDiameter: size(47.6, BOTTOM_END),
  mainJournalDiameter: size(54.8, BOTTOM_END),
  crankPinDiameter: size(43.98, SIZES),
  pistonPinToCrown: size(40, SIZES),
  /** From the axis of the crankshaft, where the sump bolts on, to the joint face of the head. */
  blockHeight: size(204, SIZES),
  headHeight: size(70.15, SIZES),
  gasketThickness: size(1.2, CAMS),
  crankshaftMass: leastMass(9900, BOTTOM_END),
  flywheelMass: leastMass(6600, BOTTOM_END),
  rodMass: leastMass(520, BOTTOM_END),
  pistonMass: leastMass(350, SIZES),
  /**
   * Between two cylinders. The ports of the Renault 5 Alpine repeat every 85 mm, and the pairs of inlet ports of the
   * Renault 5 GTL stand 85 mm on each side of the middle.
   */
  cylinderSpacing: {
    value: 85,
    unit: 'mm',
    basis: 'derived',
    method: 'portsOfTheSisters',
    citations: [cite('fia-5650', 'p. 14'), cite('fia-5841', 'p. 14')],
  },

  inletDiameter: size(33.5, INLET),
  exhaustDiameter: size(29, EXHAUST),
  stemDiameter: {
    value: 7,
    unit: 'mm',
    basis: 'published',
    citations: [INLET, EXHAUST],
  },
  inletLength: size(89.8, INLET),
  exhaustLength: size(88.9, EXHAUST),
  valveLift: size(7.086, INLET),
  springDiameter: size(28.4, SPRINGS),
  springWire: size(3.4, SPRINGS),
  /** Of the longest spring, before it is squeezed into place. */
  springFreeLength: size(42.2, SPRINGS),
  /** From the axis of the cylinder, along the crankshaft. */
  inletValveOffset: measured(17.1, 1, 'headOnTwoPhotos'),
  exhaustValveOffset: measured(17.5, 1, 'headOnTwoPhotos'),
  /** From the axis of the cylinder towards the manifolds: the stems are all parallel. */
  valveLean: measured(15, 2, 'headOnTwoPhotos', '°'),
  /** From the joint face up to the ends of the stems. They are level: the rockers are all alike. */
  stemEndHeight: measured(93.1, 1.5, 'headOnTwoPhotos'),
  /** From the axis of the cylinders, towards the manifolds. */
  stemEndOffset: measured(24.2, 1.5, 'headOnTwoPhotos'),

  camWidth: size(27, CAMS),
  camHeight: size(31.7, CAMS),
  camLift: size(4.72, CAMS),
  largeCamJournal: size(38, CAMS),
  smallCamJournal: size(34.5, CAMS),
  /** The timing and the lift of the valves are measured with it. */
  timingClearance: size(0.3, CAMS),
  inletOpens: angle(12),
  inletCloses: angle(48),
  exhaustOpens: angle(52),
  exhaustCloses: angle(8),
  /** On a cold engine. */
  inletClearance: measured(0.15, 0.05, 'clubSheet'),
  exhaustClearance: measured(0.2, 0.05, 'clubSheet'),
  rockerRatio: { value: 1.565, unit: 'ratio', basis: 'derived', method: 'liftsCompared', citations: [INLET, CAMS] },
  /** From the joint face up to the axis of the shaft on which the rockers turn. */
  rockerShaftHeight: measured(101.6, 2, 'headOnTwoPhotos'),
  /**
   * From the axis of the cylinders. The photos show it 1 mm towards the camshaft. Here, the valve opens as far as the
   * form declares.
   */
  rockerShaftOffset: measured(0, 1.5, 'shaftSetByTheLift'),
  /** The ball of the adjusting screw, in the rod: from the joint face, then from the axis of the cylinders. */
  rodEndHeight: measured(100, 3, 'headOnTwoPhotos'),
  rodEndOffset: measured(17, 1.5, 'headOnTwoPhotos'),
  /** Of the end of the rocker that slides on the valve. */
  rockerTipRadius: measured(6, 2, 'rockerOnThePhotos'),

  camshaftHeight: measured(127.4, 3, 'pinsOfTheChain'),
  camshaftOffset: measured(80.7, 3, 'pinsOfTheChain'),
  /** From the top towards the cylinders. */
  tappetLean: measured(8.7, 5, 'tappetsFromAbove', '°'),
  tappetDiameter: measured(19, 1, 'tappetsFromAbove'),
  /** From the axis of the cylinder, along the crankshaft. */
  tappetSpread: measured(24.5, 1.5, 'tappetsFromAbove'),
  /** From the axis of the camshaft to the ball of the rod, when the valve is closed. */
  tappetSeat: measured(20, 5, 'insideOfTheTappet'),

  crankshaftSprocketTeeth: counted(17, 'pinsAndTeethCounted'),
  camshaftSprocketTeeth: counted(34, 'pinsAndTeethCounted'),
  /** From one pin of the chain to the next. */
  chainPitch: measured(9.525, 0.3, 'nearestStandardChain'),
  chainLinks: counted(58, 'pinsAndTeethCounted', 'links'),
  distributorGearTeeth: counted(11, 'gearOfTheDistributor'),
  camshaftGearTeeth: counted(11, 'gearOfTheDistributor'),

  /** Where the teeth of its gear touch those of the camshaft: it goes in through a hole of the block. */
  distributorGearRadius: measured(11.2, 1, 'gearOfTheDistributor'),
  /** The shaft that turns the distributor, then the oil pump: where it meets the level of the crankshaft. */
  distributorOffset: measured(97.5, 3, 'holesOfTheBlock'),
  /** From the bottom to the top, away from the cylinders. */
  distributorLean: measured(5, 2, 'holesOfTheBlock', '°'),
  /** Of the tower of cylinder 1, from the flywheel towards the right of the car. */
  distributorFirstTower: measured(45, 45, 'towersOutOfSight', '°'),

  pistonPinDiameter: measured(18, 1.5, 'rodOnThePhotos'),
  /** With its starter ring. */
  flywheelDiameter: measured(236, 12, 'flywheelFromTheFront'),
  starterRingTeeth: {
    value: 117,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'flywheelFromTheFront',
  },
  linerDiameter: measured(79.4, 1, 'gasketFromAbove'),
  plugLean: measured(25, 8, 'headOnTwoPhotos', '°'),

  waterPumpHeight: measured(283, 12, 'pulleysFromTheFront'),
  waterPumpOffset: measured(33, 10, 'pulleysFromTheFront'),
  camshaftPulleyDiameter: measured(110, 10, 'pulleysFromTheFront'),
  waterPumpPulleyDiameter: measured(88, 8, 'pulleysFromTheFront'),
  beltTensionerDiameter: measured(62, 6, 'pulleysFromTheFront'),

  venturiDiameter: size(26, INLET),
  carburettorOutlet: size(32, INLET),
  inletPortDiameter: size(30, PORTS),
  exhaustOutletDiameter: size(37, SPRINGS),
} as const satisfies Record<string, Fact>;

/** Lift of a lobe (mm) by camshaft angle from its peak (°). The form gives the same table for both kinds of valves. */
export const lobeLift = {
  citations: [CAMS],
  points: [
    [-90, 0],
    [-75, 0.05],
    [-60, 0.2],
    [-45, 1.07],
    [-30, 2.99],
    [-15, 4.29],
    [-10, 4.53],
    [-5, 4.68],
    [0, 4.72],
    [5, 4.67],
    [10, 4.52],
    [15, 4.26],
    [30, 2.94],
    [45, 1.01],
    [60, 0.2],
    [75, 0.05],
    [90, 0],
  ],
} as const satisfies FactTable;

/**
 * Cylinder and crankshaft angle (°) when it fires. Cylinder 1 is next to the flywheel. No official document found gives
 * this order: it is estimated.
 */
export const firing = {
  citations: [
    cite('la-4l-de-sylvie-ignition', 'Réglage de l’écartement des contacts'),
    cite('la-4l-de-sylvie-valves', 'whole page'),
    cite('club-r9-r11-valves', 'p. 3'),
  ],
  points: [[1, 0], [3, 180], [4, 360], [2, 540]],
} as const satisfies FactTable;

export type FactId = keyof typeof facts;
