import type { Vector } from '../../core/vector.ts';
import { headFace, valvePosition } from './layout.ts';

/**
 * Where the air and the gases pass, for the shapes and for what flows inside them. Read on photos C, D and E of the FIA
 * form.
 */

/** The milled face at the back of the head, that both manifolds are bolted to, and the middle of its ports. */
export const HEAD_BACK = -81;
export const PORT_HEIGHT = headFace + 38;

/** The chamber that feeds the four pipes lies along the engine, above and behind the camshaft cover. */
export const PLENUM = { y: 442, z: -106, radius: 38, from: -160, to: 48 };
/** Where the pipe of each cylinder leaves the chamber: they all lean towards the flywheel on their way down. */
const OUTLETS = new Map([[1, -140], [2, -86], [3, -30], [4, 24]]);
/** The pipe leaves the chamber backwards, goes down and comes back to the head. */
const BEND = [
  { y: 446, z: -112, along: 0 },
  { y: 418, z: -146, along: 0.06 },
  { y: 366, z: -164, along: 0.3 },
  { y: 312, z: -160, along: 0.66 },
  { y: PORT_HEIGHT + 16, z: -134, along: 0.94 },
  { y: PORT_HEIGHT, z: HEAD_BACK - 6, along: 1 },
] as const;

/** From the chamber to the head. */
export function intakePipe(cylinder: number): Vector[] {
  const from = OUTLETS.get(cylinder);
  if (from === undefined) throw new RangeError(`No cylinder ${cylinder}`);
  const to = valvePosition('inlet', cylinder);
  return BEND.map(({ y, z, along }): Vector => [from + (to - from) * along, y, z]);
}
