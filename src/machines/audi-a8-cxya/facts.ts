import type { Fact, FactTable } from '../../core/fact.ts';
import { cite } from '../../sources.ts';

const DATA_SHEET = cite('audi-ssp-920493', 'p. 7');
const OIL_PUMP_DRIVE = cite('audi-ssp-920493', 'p. 48');

function estimated(unit: 'mm' | '°' | 'links', reason: string, [value, tolerance]: readonly [number, number]) {
  return { value, unit, basis: 'estimated' as const, tolerance, reason };
}

/**
 * The V8 of the EA825 series with the code CXYA, first installed in the Audi A8. Its relatives, in other cars of the
 * group, have another power and another compression.
 */
export const facts = {
  displacement: {
    value: 3996,
    unit: 'cm³',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  bankAngle: {
    value: 90,
    unit: '°',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  /** At 5500 revolutions per minute. */
  power: {
    value: 338,
    unit: 'kW',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  /** From 1850 to 4500 revolutions per minute. */
  torque: {
    value: 660,
    unit: 'Nm',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  /** The highest, counted from a vacuum: the air around us already has about 1 bar. */
  chargePressure: {
    value: 2.2,
    unit: 'bar',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  engineMass: {
    value: 231,
    unit: 'kg',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  /** With the covers of its bearings and their bolts. */
  blockMass: {
    value: 39.1,
    unit: 'kg',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 8')],
  },
  compressionRatio: {
    value: 11,
    unit: 'ratio',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  bore: {
    value: 86,
    unit: 'mm',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  stroke: {
    value: 86,
    unit: 'mm',
    basis: 'published',
    citations: [DATA_SHEET],
  },
  /** The data sheet of p. 7 says 82 mm, less than the bore: the cylinders would run into each other. */
  cylinderSpacing: {
    value: 93,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'spacingMeasuredOnTheBlock',
  },
  rodLength: {
    value: 155,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 4,
    reason: 'rodMeasuredOnTheSection',
  },
  rodBearingWidth: {
    value: 22.3,
    unit: 'mm',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 16')],
  },
  pistonPinDiameter: {
    value: 22,
    unit: 'mm',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 15')],
  },
  /** Towards the pressure side of the cylinder. The motion leaves it out: it would move a piston by 0.15 mm at most. */
  pistonOffset: {
    value: 0.5,
    unit: 'mm',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 15')],
  },
  valveLift: {
    value: 10,
    unit: 'mm',
    basis: 'estimated',
    tolerance: 1.5,
    reason: 'valvesOfAnotherAudi',
  },
  /**
   * With the adjusters at rest: the inlet as late as it goes, the exhaust as early as it goes (p. 30 of the course).
   * Negative, since the inlet then only opens after the top.
   */
  inletOpens: {
    value: -5,
    unit: '°',
    basis: 'estimated',
    tolerance: 20,
    reason: 'valvesOfAnotherAudi',
  },
  inletCloses: {
    value: 67,
    unit: '°',
    basis: 'estimated',
    tolerance: 20,
    reason: 'valvesOfAnotherAudi',
  },
  exhaustOpens: {
    value: 66,
    unit: '°',
    basis: 'estimated',
    tolerance: 20,
    reason: 'valvesOfAnotherAudi',
  },
  exhaustCloses: {
    value: 1,
    unit: '°',
    basis: 'estimated',
    tolerance: 20,
    reason: 'valvesOfAnotherAudi',
  },
  /** How far each camshaft can be turned while the engine runs, in degrees of the crankshaft. */
  camshaftAdjustment: {
    value: 50,
    unit: '°',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 29')],
  },
  /** How far the crankshaft turns while a groove pushes a pair of cams aside. */
  camSlideAngle: {
    value: 90,
    unit: '°',
    basis: 'estimated',
    tolerance: 45,
    reason: 'slideOfTheCams',
  },
  /** The highest at which the engine runs on four cylinders. It depends on the speed. */
  fourCylinderTorque: {
    value: 220,
    unit: 'Nm',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 27')],
  },
  /** The highest that the pumps of the engine give to the fuel. */
  injectionPressure: {
    value: 250,
    unit: 'bar',
    basis: 'published',
    citations: [cite('audi-ssp-920493', 'p. 80 and 81')],
  },
  crankshaftGearTeeth: {
    value: 73,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 2,
    reason: 'gearOfTheCrankshaft',
  },
  intermediateGearTeeth: {
    value: 73,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'teethCountedOnTheFigure',
  },
  /** Each of the two chains runs on its own sprocket of the intermediate gear. */
  intermediateSprocketTeeth: {
    value: 19,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'sprocketOfTheIntermediateGear',
  },
  camshaftSprocketTeeth: {
    value: 38,
    unit: 'teeth',
    basis: 'estimated',
    tolerance: 1,
    reason: 'teethCountedOnTheFigure',
  },
  crankshaftOilPumpSprocketTeeth: {
    value: 31,
    unit: 'teeth',
    basis: 'published',
    citations: [OIL_PUMP_DRIVE],
  },
  oilPumpSprocketTeeth: {
    value: 32,
    unit: 'teeth',
    basis: 'published',
    citations: [OIL_PUMP_DRIVE],
  },
  /** From the axis of the crankshaft to the face that a head is bolted to, along the bank. */
  deckHeight: estimated('mm', 'measuredOnTheSection', [230, 4]),
  gasketThickness: estimated('mm', 'fitted', [1, 0.5]),
  /** From the pin of a piston to the edge of its crown. */
  compressionHeight: estimated('mm', 'measuredOnTheSection', [32, 3]),
  mainJournalDiameter: estimated('mm', 'measuredOnTheCrankshaft', [65, 3]),
  rodJournalDiameter: estimated('mm', 'measuredOnTheCrankshaft', [54, 3]),
  /** From the face of a head to the axes of its camshafts. */
  camshaftHeight: estimated('mm', 'measuredOnTheHead', [137, 4]),
  /** From the axis of a cylinder to those of the two camshafts, across the bank. */
  inletCamshaftOffset: estimated('mm', 'measuredOnTheHead', [54.6, 4]),
  exhaustCamshaftOffset: estimated('mm', 'measuredOnTheHead', [64, 4]),
  inletValveLean: estimated('°', 'leanOfTheValves', [20, 5]),
  exhaustValveLean: estimated('°', 'leanOfTheValves', [23, 5]),
  inletValveDiameter: estimated('mm', 'valvesOfAnotherAudi', [33.8, 2]),
  exhaustValveDiameter: estimated('mm', 'valvesOfAnotherAudi', [28, 2]),
  inletValveLength: estimated('mm', 'valvesOfAnotherAudi', [104, 4]),
  exhaustValveLength: estimated('mm', 'valvesOfAnotherAudi', [102, 4]),
  valveStemDiameter: estimated('mm', 'valvesOfAnotherAudi', [6, 0.5]),
  /** Between the two valves of a pair. */
  valvePairSpacing: estimated('mm', 'fitted', [36, 2]),
  valveSpringLength: estimated('mm', 'fitted', [38, 4]),
  camBaseDiameter: estimated('mm', 'fitted', [34, 4]),
  rollerDiameter: estimated('mm', 'fitted', [17, 2]),
  /** From the end that rests on the support to the end that pushes the valve. */
  rockerLength: estimated('mm', 'fitted', [36, 4]),
  /** How far a pair of cams goes along its shaft. */
  camSlideDistance: estimated('mm', 'measuredOnTheSlidingCams', [7.5, 2]),
  timingChainPitch: estimated('mm', 'measuredOnTheHead', [8, 0.3]),
  /** What each chain needs to go around its sprockets, once its rail holds it taut. */
  rightTimingChainLinks: estimated('links', 'linksOfTheChains', [120, 4]),
  leftTimingChainLinks: estimated('links', 'linksOfTheChains', [124, 4]),
  /** The axis of the shaft that crosses the engine between the banks. The offset goes to the right bank. */
  intermediateShaftHeight: estimated('mm', 'measuredOnTheSection', [113, 4]),
  intermediateShaftOffset: estimated('mm', 'measuredOnTheSection', [12.6, 4]),
  /** From the middle of the engine, along it. */
  timingGearPlane: estimated('mm', 'measuredOnTheCrankshaft', [205, 8]),
  oilPumpPlane: estimated('mm', 'measuredOnTheCrankshaft', [206, 8]),
  oilPumpChainPitch: {
    value: 7,
    unit: 'mm',
    basis: 'published',
    citations: [OIL_PUMP_DRIVE],
  },
  oilPumpChainLinks: estimated('links', 'linksOfTheChains', [78, 4]),
  oilPumpDrop: estimated('mm', 'measuredOnTheOilPump', [62, 15]),
  oilPumpOffset: estimated('mm', 'measuredOnTheOilPump', [146, 20]),
  compressorDiameter: estimated('mm', 'measuredOnTheTurbocharger', [59, 4]),
  turbineDiameter: estimated('mm', 'measuredOnTheTurbocharger', [51, 4]),
  /** The axes of the two turbochargers, from that of the crankshaft and from the middle of the engine. */
  turbochargerHeight: estimated('mm', 'placeOfTheTurbochargers', [368, 15]),
  turbochargerOffset: estimated('mm', 'placeOfTheTurbochargers', [64, 10]),
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;

/**
 * When each cylinder fires, in degrees of crankshaft: 1-3-7-2-6-5-4-8. The course gives the order. The quarter turn
 * between two cylinders comes from the angle of the banks and from the rods that share their journals two by two.
 */
export const firing: FactTable = {
  citations: [DATA_SHEET, cite('audi-ssp-920493', 'p. 26')],
  points: [[1, 0], [3, 90], [7, 180], [2, 270], [6, 360], [5, 450], [4, 540], [8, 630]],
};

/** At low load, only these fire: 1-7-6-4. The cams of the four others are pushed aside. */
export const firingOnFour: FactTable = {
  citations: [DATA_SHEET, cite('audi-ssp-920493', 'p. 26')],
  points: [[1, 0], [7, 180], [6, 360], [4, 540]],
};

/** The two cylinders that share each journal of the crankshaft, right bank first, from the front of the engine. */
export const sharedJournals: FactTable = {
  citations: [cite('audi-ssp-920493', 'p. 12 and 26')],
  points: [[1, 5], [2, 6], [3, 7], [4, 8]],
};
