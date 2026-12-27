import { facts } from '../facts.ts';

/**
 * The section of the gearbox in the manual, p. 21-1, carries no dimension. Its bearings are in the catalogue of their
 * maker: their diameters give the scale. Positions are read on the drawing, in its own points, to stay easy to check.
 */
const POINTS_PER_MILLIMETRE = 1.91;
/** The middle of the shafts, where the machine turns under the hand. */
const MIDDLE = 400;

/** From a position along the shafts on the drawing to millimetres. */
export function along(point: number): number {
  return (point - MIDDLE) / POINTS_PER_MILLIMETRE;
}

/** The middle of each hub. A sleeve goes from there to the wheels on both sides. */
export const hubs = {
  firstSecond: facts.firstSecondHub.value,
  thirdFourth: facts.thirdFourthHub.value,
  fifth: facts.fifthHub.value,
} as const;

/** The middle of the teeth of the driven wheel, where the driving one is not quite in front of it. */
export const planes = {
  first: hubs.firstSecond + 29.9,
  fourth: hubs.thirdFourth - 31.2,
  output: along(547),
} as const;
