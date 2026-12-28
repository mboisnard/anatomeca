import type { LiftLaw } from './cam.ts';

/** From the tip of the valve: along its axis away from the cylinder, then square to it, away from the support. */
export type RockerPoint = readonly [along: number, across: number];

/**
 * A finger between a cam and a valve. One end rests on a support, the other one pushes the valve with a round pad, and
 * the cam rolls on a roller between the two. In millimetres, while the valve is shut.
 */
export interface RollerRocker {
  support: RockerPoint;
  roller: RockerPoint;
  rollerRadius: number;
  /** The centre of the round pad that slides on the tip of the valve. */
  pad: RockerPoint;
  /** The axis of the cam. */
  cam: RockerPoint;
}

/** How far the rocker has turned around its support once the valve is open this far, in radians. */
export function rockerAngle({ support, pad }: RollerRocker, lift: number): number {
  const [along, across] = [pad[0] - support[0], pad[1] - support[1]];
  const reach = Math.hypot(along, across);
  return Math.asin(along / reach) - Math.asin((along - lift) / reach);
}

/** Where the roller is once the valve is open this far. */
export function rollerAt(rocker: RollerRocker, lift: number): RockerPoint {
  const { support, roller } = rocker;
  const angle = rockerAngle(rocker, lift);
  const [along, across] = [roller[0] - support[0], roller[1] - support[1]];
  return [
    support[0] + along * Math.cos(angle) - across * Math.sin(angle),
    support[1] + along * Math.sin(angle) + across * Math.cos(angle),
  ];
}

/** The round part of the cam, that leaves the valve shut. */
export function baseRadius({ cam, roller, rollerRadius }: RollerRocker): number {
  return Math.hypot(cam[0] - roller[0], cam[1] - roller[1]) - rollerRadius;
}

const STEP = 1e-3;

/**
 * The outline of the cam that gives this lift to the valve, when the cam is at its highest. It holds for both ways of
 * turning, since the lift is the same before and after its peak.
 * @param lift by the angle of the cam from its peak
 */
export function rollerCamOutline(rocker: RollerRocker, lift: LiftLaw, points: number): RockerPoint[] {
  /** The middle of the roller, seen from the cam. */
  function middleAt(turned: number): RockerPoint {
    const [along, across] = rollerAt(rocker, lift(Math.atan2(Math.sin(turned), Math.cos(turned))));
    const [a, b] = [along - rocker.cam[0], across - rocker.cam[1]];
    return [a * Math.cos(turned) - b * Math.sin(turned), a * Math.sin(turned) + b * Math.cos(turned)];
  }
  return Array.from({ length: points }, (_, i) => {
    const turned = (i / points) * 2 * Math.PI;
    const [along, across] = middleAt(turned);
    const [before, after] = [middleAt(turned - STEP), middleAt(turned + STEP)];
    const [da, db] = [after[0] - before[0], after[1] - before[1]];
    const length = Math.hypot(da, db);
    // Square to the way of the middle of the roller, towards the cam
    return [along - (rocker.rollerRadius * db) / length, across + (rocker.rollerRadius * da) / length];
  });
}
