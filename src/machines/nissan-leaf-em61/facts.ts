import type { Fact } from '../../core/fact.ts';
import type { Citation } from '../../core/source.ts';
import { cite } from '../../sources.ts';

const RATINGS = cite('ornl-benchmarking-2012', 'slide 22');
const REDUCER = cite('ornl-benchmarking-2012', 'slide 23');
const MOTOR = cite('ornl-benchmarking-2013', 'slide 10');
const DIMENSIONS = cite('ornl-motor-2013', 'slide 14');
const WINDING = cite('mcmaster-traction-machines', 'p. 55');
const SLOT = cite('mcmaster-traction-machines', 'p. 64');
const EXCITATION = cite('mcmaster-traction-machines', 'p. 98 and 99');
const JACKET = cite('nrel-thermal-2016', 'p. 3');
const GEARS = cite('ornl-gearing-2013', 'p. 10');

/** In millimetres. */
function size<Size extends number>(value: Size, citation: Citation) {
  return { value, unit: 'mm', basis: 'published', citations: [citation] } as const satisfies Fact;
}

function teeth<Count extends number>(value: Count) {
  return { value, unit: 'teeth', basis: 'published', citations: [REDUCER, GEARS] } as const satisfies Fact;
}

/**
 * Read on the photos of the open reducer. Their scale comes from the bearing of the motor pinion, which has the size
 * of a 6207 bearing: 72 mm across.
 */
function measured(value: number, tolerance: number, unit: 'mm' | '°') {
  return { value, unit, basis: 'estimated', tolerance, reason: 'gearsOnThePhoto' } as const satisfies Fact;
}

/** The laboratory finds the shape of a 6207 bearing on the shaft of the motor pinion. These are its standard sizes. */
function likeA6207(value: number) {
  return { value, unit: 'mm', basis: 'estimated', tolerance: 1, reason: 'likeA6207' } as const satisfies Fact;
}

/** Scaled on the diameter of the rotor, which lies beside it on the photo. */
function besideTheRotor(value: number, tolerance: number) {
  return { value, unit: 'mm', basis: 'estimated', tolerance, reason: 'rotorOnThePhoto' } as const satisfies Fact;
}

/** No photo shows it: the front plate hides it. */
function hidden(value: number, tolerance: number) {
  return { value, unit: 'mm', basis: 'estimated', tolerance, reason: 'hiddenBearing' } as const satisfies Fact;
}

/** The front powertrain of the first LEAF. The motor carries the letters EM61 on its housing. */
export const facts = {
  power: {
    value: 80,
    unit: 'kW',
    basis: 'published',
    citations: [RATINGS, cite('nissan-leaf-press-kit-2012', 'specifications')],
  },
  torque: { value: 280, unit: 'Nm', basis: 'published', citations: [RATINGS, MOTOR] },
  topSpeed: { value: 10_390, unit: 'rpm', basis: 'published', citations: [RATINGS, MOTOR] },
  /** Of the battery side of the inverter, during the measurements of the laboratory. */
  supplyVoltage: {
    value: 375,
    unit: 'V',
    basis: 'published',
    citations: [cite('ornl-benchmarking-2013', 'slide 11')],
  },
  /** About, as the laboratory received it, with the cables that its photo shows. */
  motorMass: { value: 56, unit: 'kg', basis: 'published', citations: [MOTOR] },
  reducerMass: { value: 26.8, unit: 'kg', basis: 'published', citations: [REDUCER] },

  slots: { value: 48, unit: 'slots', basis: 'published', citations: [RATINGS, DIMENSIONS] },
  poles: { value: 8, unit: 'poles', basis: 'published', citations: [RATINGS, DIMENSIONS] },
  statorDiameter: size(198.12, DIMENSIONS),
  statorBore: size(130.96, DIMENSIONS),
  statorLength: size(151.38, DIMENSIONS),
  rotorDiameter: size(129.97, DIMENSIONS),
  rotorLength: size(151.16, DIMENSIONS),
  rotorMass: { value: 16.45, unit: 'kg', basis: 'published', citations: [DIMENSIONS] },
  shaftDiameter: size(44.45, DIMENSIONS),
  airGap: { value: 0.495, unit: 'mm', basis: 'derived', method: 'halfTheDifference', citations: [DIMENSIONS] },
  laminationThickness: size(0.3, cite('ornl-benchmarking-2013', 'slide 11')),

  /**
   * Across the stator, where the slots start near the bore, and where their round ends stop. The thesis gives them for
   * its own model, whose stator is 200 mm across.
   */
  slotStart: size(132.817, SLOT),
  slotEnd: size(172.886, SLOT),
  /** From the slot where a coil goes in to the one where it comes back. */
  coilSpan: { value: 6, unit: 'slots', basis: 'published', citations: [SLOT] },
  /** Past the laminations, towards the reducer. */
  shortCoilEnd: { value: 20, unit: 'mm', basis: 'estimated', tolerance: 8, reason: 'coilEnds' },
  /** On the other side, where the three phases come in. */
  longCoilEnd: { value: 45, unit: 'mm', basis: 'estimated', tolerance: 16, reason: 'coilEnds' },

  magnets: {
    value: 432,
    unit: 'magnets',
    basis: 'derived',
    method: 'magnetRows',
    citations: [WINDING, DIMENSIONS, cite('mcmaster-traction-machines', 'p. 60 and 97')],
  },
  magnetMass: { value: 1.895, unit: 'kg', basis: 'published', citations: [DIMENSIONS] },
  /** All magnets have about the same length along the shaft: 8.34 mm for the small ones. */
  magnetLength: size(8.36, WINDING),
  largeMagnetWidth: size(28.85, WINDING),
  largeMagnetThickness: size(3.79, WINDING),
  smallMagnetWidth: size(21.3, WINDING),
  smallMagnetThickness: size(2.29, WINDING),
  /** The thesis gives the angle. The photo of the rotor shows that it comes in one step, between two halves. */
  skew: { value: 3.75, unit: '°', basis: 'published', citations: [WINDING, RATINGS] },

  /** The coolant goes round the stator in three channels. The laboratory rounds these four sizes. */
  channelWidth: size(35, JACKET),
  channelHeight: size(12.5, JACKET),
  jacketDiameter: size(250, JACKET),
  jacketLength: size(210, JACKET),

  /** Of the resolver, which tells the inverter where the rotor is. */
  resolverTeeth: { value: 10, unit: 'teeth', basis: 'published', citations: [MOTOR] },
  resolverLobes: { value: 4, unit: 'lobes', basis: 'published', citations: [MOTOR] },
  /** Of the bearing between the rotor and the reducer, then of the one at the other end. */
  motorBearingBore: hidden(35, 5),
  motorBearingDiameter: hidden(72, 10),
  motorBearingWidth: hidden(17, 4),
  rearBearingBore: besideTheRotor(30, 5),
  rearBearingDiameter: besideTheRotor(62, 5),
  rearBearingWidth: besideTheRotor(16, 3),

  motorPinionTeeth: teeth(17),
  intermediateWheelTeeth: teeth(31),
  outputPinionTeeth: teeth(17),
  ringTeeth: teeth(74),
  totalRatio: {
    value: 7.9377,
    unit: 'ratio',
    basis: 'published',
    citations: [cite('nissan-leaf-press-kit-2012', 'specifications'), REDUCER],
  },
  motorToIntermediate: measured(83, 3, 'mm'),
  intermediateToAxle: measured(123, 5, 'mm'),
  /** Below the horizontal, from the motor to the intermediate shaft. */
  intermediateDrop: measured(25, 8, '°'),
  /** Above the horizontal, from the intermediate shaft to the axle. */
  axleRise: measured(8, 8, '°'),
  /** Of the two bearings of the motor pinion. */
  gearBearingBore: likeA6207(35),
  gearBearingDiameter: likeA6207(72),
  gearBearingWidth: likeA6207(17),
  /** Of the two bearings of the intermediate shaft: as wide across, for a thinner shaft. */
  shaftBearingBore: measured(30, 4, 'mm'),
  shaftBearingDiameter: measured(72, 4, 'mm'),
  shaftBearingWidth: measured(17, 4, 'mm'),
  /** Of the two bearings that carry the differential. */
  axleBearingBore: measured(40, 4, 'mm'),
  axleBearingDiameter: measured(80, 4, 'mm'),
  axleBearingWidth: measured(18, 3, 'mm'),
  helix: { value: 25, unit: '°', basis: 'estimated', tolerance: 8, reason: 'slantOfTheTeeth' },
  parkingTeeth: { value: 9, unit: 'teeth', basis: 'estimated', tolerance: 1, reason: 'parkingWheelOnThePhoto' },
  sideGearTeeth: { value: 22, unit: 'teeth', basis: 'estimated', tolerance: 5, reason: 'gearInTheWindow' },
  planetTeeth: { value: 12, unit: 'teeth', basis: 'estimated', tolerance: 4, reason: 'gearInTheWindow' },

  /** Of the current ahead of the voltage that the magnets make, at full torque. One period of the current is 360°. */
  currentLead: { value: 50, unit: '°', basis: 'published', citations: [EXCITATION] },
  /** From a pole of the rotor forwards to the pole of the coils that pulls it. */
  fieldLead: {
    value: 35,
    unit: '°',
    basis: 'derived',
    method: 'fieldFromCurrent',
    citations: [EXCITATION],
  },
  /** What a wheel turns more than the middle of the axle in the tight bend that we show, and the other wheel less. */
  bendShare: { value: 0.15, unit: 'ratio', basis: 'estimated', tolerance: 0.1, reason: 'bendWeShow' },
} as const satisfies Record<string, Fact>;

export type FactId = keyof typeof facts;
