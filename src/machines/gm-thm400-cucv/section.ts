/**
 * The lengthwise section of the patent, figure 1a, read in the points of its picture, x to the back of the truck and y
 * down. It has no dimension: the two diameters of plates that their maker gives set the scale, and agree on it.
 */
const MILLIMETRES_PER_POINT = 0.157;
/** The axis of the shafts on the picture. */
const AXIS = 1104;
/** The middle of the gearbox, where it turns under the hand. */
const MIDDLE = 1750;

export type DrawnPoint = readonly [x: number, y: number];

/** From the middle of the gearbox, in millimetres. */
export function along(x: number): number {
  return (x - MIDDLE) * MILLIMETRES_PER_POINT;
}

/** The other way round, for a face whose place is computed. */
export function pointAt(millimetres: number): number {
  return MIDDLE + millimetres / MILLIMETRES_PER_POINT;
}

/** From the axis of the shafts, in millimetres. */
export function radiusAt(y: number): number {
  return (AXIS - y) * MILLIMETRES_PER_POINT;
}
