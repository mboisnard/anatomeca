import type { Vector } from '../../core/vector.ts';
import { BANKS, ENDS, lobePosition, sideOf, VALVE_KINDS } from './layout.ts';
import { CAMSHAFT_Y, COOLER, COOLER_OIL, MAINS, PUMP, STRAINER } from './stations.ts';

/**
 * The way of the oil, as the manual of 1944 draws it: strainer, pump, cooler, then the bearings. Where each drilling
 * goes through the metal is not documented.
 */
export const DRILLING = 4;
const PORT = -170;
const [ALONG_LOW, ALONG_HIGH, RISER] = [-66, 86, 19];
const MIDDLES = Object.values(MAINS).map(([from, to]) => (from + to) / 2);

/** From the hollow of the strainer to the pump. */
export const SUCTION: readonly Vector[] = [
  [STRAINER.x, -158, 0],
  [STRAINER.x - 14, -150, 0],
  [-62, -146, 30],
  [-100, -146, 82],
  [-140, -146, 86],
  [PORT, -136, 72],
  [PORT, PUMP.y - 3, 52],
  [PORT, PUMP.y, 37],
  [PORT, PUMP.y, 22],
];
/** The part of it that is drilled in the crankcase. */
export const SUCTION_IN_THE_CASE = SUCTION.slice(4);

export const TO_THE_COOLER: readonly Vector[] = [
  [PORT, PUMP.y, -22],
  [PORT, PUMP.y, -38],
  [PORT, ALONG_LOW + 5, -74],
  [PORT + 24, ALONG_LOW, -80],
  [RISER - 14, ALONG_LOW, -84],
  // Between two cylinders, outside the circle of the cranks
  [RISER, -50, -91],
  [RISER, 38, -91],
  [RISER + 6, 60, -80],
  [RISER + 26, 68, COOLER_OIL.z],
  [COOLER_OIL.in, 84, COOLER_OIL.z],
  [COOLER_OIL.in, COOLER.foot - 0.5, COOLER_OIL.z],
];
/** Up one tube, and down beside it. */
export const COOLING_LOOP: readonly Vector[] = [
  [COOLER_OIL.in, COOLER.foot - 1, COOLER_OIL.z],
  [COOLER_OIL.in, COOLER.top - 24, COOLER_OIL.z],
  [COOLER_OIL.in + 6, COOLER.top - 7, COOLER_OIL.z],
  [COOLER_OIL.out - 6, COOLER.top - 7, COOLER_OIL.z],
  [COOLER_OIL.out, COOLER.top - 24, COOLER_OIL.z],
  [COOLER_OIL.out, COOLER.foot - 1, COOLER_OIL.z],
];
export const FROM_THE_COOLER: readonly Vector[] = [
  [COOLER_OIL.out, COOLER.foot - 0.5, COOLER_OIL.z],
  [COOLER_OIL.out, 91, -66],
  [84, ALONG_HIGH, -42],
];
/** All along the engine, above the crankshaft. */
export const GALLERY: readonly Vector[] = [[112, ALONG_HIGH, -42], [MIDDLES[0] ?? 0, ALONG_HIGH, -42]];
/** From there to each main bearing, then to the bearing of the camshaft under it. */
export const TO_THE_BEARINGS: readonly (readonly Vector[])[] = MIDDLES.map((x) => (
  [[x, ALONG_HIGH, -42], [x, 29, -14]]));
export const TO_THE_CAMSHAFT: readonly (readonly Vector[])[] = MIDDLES.map((x) => (
  [[x, -32.6, 0], [x, CAMSHAFT_Y + 12.6, 0]]));

/** Behind each tappet, the oil that comes back from the head falls into the sump. */
export const RETURN = { radius: 3.5, z: 80 };
export const TO_THE_SUMP: readonly (readonly Vector[])[] = BANKS.flatMap((bank) => VALVE_KINDS.flatMap((kind) => (
  ENDS.map((end) => {
    const [x, z] = [lobePosition(kind, end), RETURN.z * sideOf(bank)];
    return [[x, CAMSHAFT_Y, z], [x, -128, z]] as const;
  }))));
