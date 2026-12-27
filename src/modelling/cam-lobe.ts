import { lobeOutline, type LiftLaw } from '../core/mechanisms/cam.ts';
import { plateX, type Solid } from './solid.ts';

interface CamLobe {
  lift: LiftLaw;
  baseRadius: number;
  /** Where the peak points, from the top towards the front, in radians. */
  angle: number;
}

/** A lobe that gives this lift to a flat follower, on the main axis. */
export function camLobe({ lift, baseRadius, angle }: CamLobe, from: number, to: number): Solid {
  // From the peak along +x of the drawing, to an angle that goes from the top towards the front
  return plateX(lobeOutline(lift, baseRadius, 120).map(([along, across]) => [
    along * Math.sin(angle) + across * Math.cos(angle),
    along * Math.cos(angle) - across * Math.sin(angle),
  ]), from, to);
}
