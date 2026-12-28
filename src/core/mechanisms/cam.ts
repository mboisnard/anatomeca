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

/** In millimetres. The nose is the end of the lobe, and each flank goes from it to the round part. */
interface ArcLobe {
  baseRadius: number;
  highest: number;
  noseRadius: number;
  flankRadius: number;
}

/** A lobe drawn with a compass: its round part, two equal flanks and a nose, each one an arc that follows the last. */
export function arcLift({ baseRadius, highest, noseRadius, flankRadius }: ArcLobe): LiftLaw {
  // The centre of the shaft and those of the nose and of a flank make a triangle, of which the three sides are known
  const [nose, flank] = [baseRadius + highest - noseRadius, flankRadius - baseRadius];
  const end = Math.acos(((flankRadius - noseRadius) ** 2 - nose ** 2 - flank ** 2) / (2 * nose * flank));
  const noseEnd = Math.atan2(flank * Math.sin(end), nose + flank * Math.cos(end));

  return (angleFromPeak) => {
    const angle = Math.abs(angleFromPeak);
    if (angle <= noseEnd) return nose * Math.cos(angle) + noseRadius - baseRadius;
    return angle < end ? flank * (1 - Math.cos(end - angle)) : 0;
  };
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
