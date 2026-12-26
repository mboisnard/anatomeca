import { cross, normalize, type Vector } from '../vector.ts';

/**
 * Two forks joined by a cross, whose two pins stay at right angles. The pin of the driven fork points at right angles
 * to that of the driving fork, and to its own shaft.
 */
export function drivenPin(drivenShaft: Vector, drivingPin: Vector): Vector {
  return normalize(cross(drivenShaft, drivingPin));
}

/**
 * Turns of the driven shaft for one turn of the driving one, at this very moment.
 * @param bend angle between the two shafts
 * @param drivingAngle 0 when the pin of the driving fork lies in the plane of the two shafts
 */
export function speedRatio(bend: number, drivingAngle: number): number {
  return Math.cos(bend) / (1 - (Math.sin(bend) * Math.cos(drivingAngle)) ** 2);
}
