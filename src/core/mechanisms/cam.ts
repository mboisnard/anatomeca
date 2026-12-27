import { toDegrees, wrapAngle } from '../angle.ts';
import type { Vector2 } from './belt.ts';
import { curveThrough, type Points } from './curve.ts';

/** Lift of a flat follower, from the angle between the peak of the lobe and the follower, in radians. */
export type LiftLaw = (angleFromPeak: number) => number;

/** A lobe with two equal flanks, from a table of degrees after its peak and lifts. */
export function evenLift(table: Points): LiftLaw {
  const lift = curveThrough(table);
  return (angleFromPeak) => lift(Math.abs(toDegrees(angleFromPeak)));
}

const STEP = 1e-3;

/** The outline of the lobe that gives this lift to a flat follower. The peak points along +x. */
export function lobeOutline(lift: LiftLaw, baseRadius: number, points: number): Vector2[] {
  return Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * 2 * Math.PI;
    const fromPeak = wrapAngle(angle, 2 * Math.PI);
    const height = baseRadius + lift(fromPeak);
    const slope = (lift(fromPeak + STEP) - lift(fromPeak - STEP)) / (2 * STEP);
    return [
      height * Math.cos(angle) - slope * Math.sin(angle),
      height * Math.sin(angle) + slope * Math.cos(angle),
    ];
  });
}
