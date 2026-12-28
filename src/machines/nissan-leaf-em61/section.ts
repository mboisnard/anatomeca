import { facts } from './facts.ts';

/**
 * Where things are along the shaft of the motor, in millimetres from the middle of the stator, towards the reducer.
 * The lengths of the stator, of the rotor and of the water jacket are published. The rest is read on the photos of the
 * laboratory, whose perspective leaves a few millimetres of doubt.
 */
export type Span = readonly [from: number, to: number];

function centred(length: number): Span {
  return [-length / 2, length / 2];
}

const stator = centred(facts.statorLength.value);
const rotor = centred(facts.rotorLength.value);
const JOINT = 116;

export const along = {
  stator,
  rotor,
  /** The plates that close both ends of the rotor. */
  rearPlate: [rotor[0] - 7, rotor[0]],
  frontPlate: [rotor[1], rotor[1] + 7],
  /** The housing, between the joint with its rear cover and the one with its front plate. */
  housing: [JOINT - facts.jacketLength.value, JOINT],
  rearBearing: [-107, -91],
  resolver: [-126, -117],
  rearCover: -149,
  frontBearing: [92, 109],
  /** Against the reducer. */
  frontFace: 143,
  motorShaft: [-139, 186],

  pinionBearing: [154, 171],
  intermediateBearing: [156, 173],
  /** At the other end of both shafts, then of the differential. */
  farBearing: [237, 254],
  axleBearing: [96, 114],
  farAxleBearing: [236, 254],
  parkingWheel: [174, 186],
  /** Of the output pinion with the ring gear, nearer the motor. */
  secondPair: [177, 206],
  /** Of the motor pinion with the intermediate wheel. */
  firstPair: [210, 230],
  /** Of the two halves of the reducer. */
  caseJoint: 193,
  /** Where the four small gears of the differential meet. */
  crossPin: 146,
} as const satisfies Record<string, Span | number>;

export function middleOf([from, to]: Span): number {
  return (from + to) / 2;
}
