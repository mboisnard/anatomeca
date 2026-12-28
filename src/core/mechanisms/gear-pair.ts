import type { Vector } from '../vector.ts';

const TURN = 2 * Math.PI;

/** What it takes to draw the teeth of a wheel. */
export interface ToothedWheel {
  teeth: number;
  /** Of the pitch circle, in millimetres. */
  radius: number;
  /** In radians, positive for a right-hand screw. */
  helix: number;
  /** Where one of the teeth is around the shaft when nothing has turned yet. */
  toothAt: number;
}

/** Away from a shaft along the main axis, at an angle that starts from the top and goes towards z. */
export function polar(distance: number, around: number, [x, y, z]: Vector = [0, 0, 0]): Vector {
  return [x, y + distance * Math.cos(around), z + distance * Math.sin(around)];
}

/** Where one shaft sees another, as the angle of `polar`. */
export function direction([, fromY, fromZ]: Vector, [, toY, toZ]: Vector): number {
  return Math.atan2(toZ - fromZ, toY - fromY);
}

/** Two wheels in mesh. A tooth of the driving wheel faces the driven wheel, which has a gap there. */
export function mesh(
  [driving, driven]: readonly [number, number],
  [from, to]: readonly [Vector, Vector],
  helix: number,
): readonly [ToothedWheel, ToothedWheel] {
  const distance = Math.hypot(...to.map((along, axis) => along - (from[axis] ?? 0)));
  const towards = direction(from, to);
  const module = (2 * distance) / (driving + driven);
  return [
    { teeth: driving, radius: (module * driving) / 2, helix, toothAt: towards },
    { teeth: driven, radius: (module * driven) / 2, helix: -helix, toothAt: towards + TURN / 2 + TURN / driven / 2 },
  ];
}
