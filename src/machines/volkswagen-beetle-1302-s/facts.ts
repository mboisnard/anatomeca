import type { Fact, FactTable } from '../../core/fact.ts';
import type { Citation } from '../../core/source.ts';
import { cite } from '../../sources.ts';

const CAMS = cite('fia-5364', 'p. 4');
const ENGINE = cite('fia-5364', 'p. 8');
const VALVES = cite('fia-5364', 'p. 9');
const POWER = cite('fia-5364', 'p. 10');

/** In millimetres. */
function size<Size extends number>(value: Size, citation: Citation) {
  return { value, unit: 'mm', basis: 'published', citations: [citation] } as const satisfies Fact;
}

function mass<Mass extends number>(value: Mass) {
  return { value, unit: 'kg', basis: 'published', citations: [ENGINE] } as const satisfies Fact;
}

function angle<Angle extends number>(value: Angle) {
  return { value, unit: '°', basis: 'published', citations: [VALVES] } as const satisfies Fact;
}

/** Read in the form of a sister engine, made in Brazil with the same bore, stroke and crankshaft weight. */
function fromBrazil<Size extends number>(value: Size, citation: Citation) {
  return { value, unit: 'mm', basis: 'derived', method: 'sameAsInBrazil', citations: [citation] } as const satisfies Fact;
}

/** In no document: measured on a photo that gives one of its sizes, or chosen to agree with what is published. */
function measured<Reason extends string>(value: number, tolerance: number, reason: Reason, unit: 'mm' | '°' = 'mm') {
  return { value, unit, basis: 'estimated', tolerance, reason } as const satisfies Fact;
}

/** The 1.6 litre engine of the Beetle 1302 S, built from August 1970. It carries the letters AD. */
export const facts = {
  displacement: { value: 1584, unit: 'cm³', basis: 'published', citations: [ENGINE] },
  /** 50 PS at 4000 revolutions per minute. */
  power: { value: 36.8, unit: 'kW', basis: 'derived', method: 'oldUnits', citations: [POWER] },
  powerSpeed: { value: 4000, unit: 'rpm', basis: 'published', citations: [POWER] },
  /** 10.8 mkg at 2800 revolutions per minute. */
  torque: { value: 106, unit: 'Nm', basis: 'derived', method: 'oldUnits', citations: [POWER] },
  torqueSpeed: { value: 2800, unit: 'rpm', basis: 'published', citations: [POWER] },
  compressionRatio: { value: 7.5, unit: 'ratio', basis: 'published', citations: [ENGINE] },
  /** Left above the piston at the top. It gives a ratio of 7.3, slightly under the declared one. */
  chamberVolume: { value: 62.46, unit: 'cm³', basis: 'published', citations: [ENGINE] },
  /** The hollow of the head alone. The rest is the space that the piston leaves in its cylinder. */
  headVolume: {
    value: 49,
    unit: 'cm³',
    basis: 'derived',
    method: 'sameAsInBrazil',
    citations: [cite('fia-5848', 'p. 9')],
  },
  /** Between the crown at its highest and the end of the cylinder. */
  crownGap: {
    value: 2.3,
    unit: 'mm',
    basis: 'derived',
    method: 'volumeLeftInTheCylinder',
    citations: [ENGINE, cite('fia-5848', 'p. 9')],
  },
  oilVolume: { value: 2500, unit: 'cm³', basis: 'published', citations: [ENGINE] },

  bore: size(85.5, ENGINE),
  stroke: size(69, ENGINE),
  pistonPinToCrown: size(39.4, ENGINE),
  crankPinDiameter: size(55, ENGINE),
  rodLength: fromBrazil(137, cite('fia-a-5333', 'p. 3')),
  /** The other Brazilian form gives 57.3 mm, p. 4. */
  bigEndDiameter: fromBrazil(57.8, cite('fia-a-5333', 'p. 3')),
  mainJournalDiameter: fromBrazil(54.99, cite('fia-5848', 'p. 4')),
  /** The fourth bearing, past the gears. The first form of the 1302 S does not count it. */
  endJournalDiameter: {
    value: 42.01,
    unit: 'mm',
    basis: 'derived',
    method: 'sameAsInBrazil',
    citations: [cite('fia-5848', 'p. 4'), cite('bios-998', 'p. 14')],
  },
  crankshaftMass: mass(8.6),
  rodMass: mass(0.61),
  /** With its pin and its rings. */
  pistonMass: mass(0.65),
  flywheelMass: mass(7.04),
  /** The part is described for a bore of 85.2 mm: only its height is taken. */
  topRingHeight: size(2, cite('vw-part-341107302', 'product description')),
  oilRingHeight: size(5, cite('vw-part-341107371', 'product description')),
  pistonPinDiameter: measured(22, 1, 'pinOnThePhoto'),
  pistonPinLength: size(63, cite('vw-part-111107411', 'product details')),
  /** Between two cylinders on the same side. */
  cylinderSpacing: measured(112, 2, 'headOnThePhotos'),
  /** The left cylinders stand nearer to the flywheel by this much: two rods never share a journal. */
  bankOffset: measured(38, 4, 'rowsOfHoles'),

  inletDiameter: size(35.6, VALVES),
  exhaustDiameter: size(32.1, VALVES),
  stemDiameter: fromBrazil(7.9, cite('fia-a-5333', 'p. 4 and 5')),
  inletLength: fromBrazil(111.6, cite('fia-a-5333', 'p. 4')),
  /**
   * The Brazilian form declares 118.8 mm, but its exhaust valve opens further: it is another valve. This one is
   * given to the nearest millimetre.
   */
  exhaustLength: size(113, cite('vw-part-113109612a', 'product details')),
  /** From the axis of the cylinder, towards its neighbour for the inlet valve, away from it for the other. */
  inletValveOffset: measured(22, 1.5, 'headOnThePhotos'),
  exhaustValveOffset: measured(19, 1.5, 'headOnThePhotos'),
  /** From the axis of the cylinder down to that of the stem, away from the crankcase. */
  valveTilt: measured(9.5, 1, 'sectionOfTheHead', '°'),
  chamberDepth: measured(12, 1.5, 'sectionOfTheHead'),

  inletLift: size(8.8, VALVES),
  exhaustLift: size(8.5, VALVES),
  /** On a cold engine. */
  valveClearance: size(0.1, VALVES),
  /** The four angles are measured with this clearance: only for the measure. */
  timingClearance: size(1, VALVES),
  inletOpens: angle(7.5),
  inletCloses: angle(37),
  exhaustOpens: angle(44.5),
  exhaustCloses: angle(4),

  camBaseRadius: size(15.5, CAMS),
  inletCamReach: size(23.3, CAMS),
  exhaustCamReach: size(22.9, CAMS),
  inletCamNose: measured(7.2, 1, 'lobeFittedToTheTiming'),
  exhaustCamNose: measured(8.4, 1, 'lobeFittedToTheTiming'),
  camFlank: measured(60, 30, 'lobeFittedToTheTiming'),
  rockerRatio: { value: 1.15, unit: 'ratio', basis: 'derived', method: 'liftsCompared', citations: [CAMS, VALVES] },
  /** Of the round end of the adjusting screw, which presses the valve. */
  screwTipRadius: measured(4, 1.5, 'screwOfTheSmallEngine'),
  /** From one round end to the other. */
  pushrodLength: size(271.5, cite('vw-part-113109301d', 'product description')),
  /** From the axis of the camshaft to the ball of the pushrod, when the valve is closed. */
  tappetSeat: measured(61.4, 5, 'rodToItsRocker'),
  rockerShaftLength: size(194, cite('vw-part-113109407', 'product details')),
  springDiameter: size(31, cite('vw-part-113109623a', 'product details')),
  camshaftDrop: measured(98, 5, 'wheelsOfTheGears'),
  /** From the axis of the cylinder down to the holes of the pushrods in the head. */
  pushrodDrop: measured(88, 7, 'headOnThePhotos'),
  crankshaftGearTeeth: { value: 25, unit: 'teeth', basis: 'estimated', tolerance: 2, reason: 'teethCounted' },
  camshaftGearTeeth: { value: 50, unit: 'teeth', basis: 'estimated', tolerance: 4, reason: 'twiceTheTeeth' },

  fanBlades: { value: 28, unit: 'blades', basis: 'published', citations: [ENGINE] },
  fanDiameter: fromBrazil(232, cite('fia-5848', 'p. 9')),
  /** The hole in the middle, where the air comes in. */
  fanInletDiameter: fromBrazil(146, cite('fia-5848', 'p. 9')),
  /** Of the fan and the generator for one turn of the crankshaft. An engine of 1941 had 1.75. */
  fanRatio: { value: 1.55, unit: 'ratio', basis: 'estimated', tolerance: 0.1, reason: 'pulleysCompared' },
  /** The belt of the cars with a dynamo. Those with an alternator have another one, of 912 mm. */
  beltLength: size(905, cite('vw-part-111903137d', 'product description')),
  beltWidth: size(9.7, cite('vw-part-111903137d', 'product description')),
  generatorPulleyDiameter: measured(106, 6, 'pulleysOnThePhotos'),
  /** From the axis of the crankshaft towards the right side of the car. */
  generatorOffset: measured(80, 10, 'pulleysOnThePhotos'),
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;

/**
 * The cylinders that face each other, the right one first, from the flywheel. That cylinder 1 is on the right is the
 * usual numbering: no document found says it. The report puts it near the flywheel. Two pistons that face each other
 * go out together and fire one turn apart, so its order, 1, 4, 3, 2, pairs 1 with 3 and 4 with 2.
 */
export const facingCylinders = {
  citations: [cite('bios-998', 'p. 14'), cite('us-army-tm-e9-803', 'p. 66')],
  points: [[1, 3], [2, 4]],
} as const satisfies FactTable;

/** When each cylinder fires, in degrees after cylinder 1. An engine of 1941 has this order cast on its crankcase. */
export const firing = {
  citations: [cite('bios-998', 'p. 14'), cite('us-army-tm-e9-803', 'p. 62')],
  points: [[1, 0], [4, 180], [3, 360], [2, 540]],
} as const satisfies FactTable;
