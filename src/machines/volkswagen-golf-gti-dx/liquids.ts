import type { Flow, Liquid } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import type { PartId } from './parts.ts';

/** A drilled passage. */
export interface Bore {
  /** The holes meet at these points. */
  through: readonly Vector[];
  radius: number;
}

type Along = (path: readonly Vector[], radius: number) => Flow<PartId>;

/** A liquid that never stops while the engine turns: the V-belt or the distributor drives its pump. */
export function flowOf(tone: Liquid): Along {
  return (path, radius) => ({ tone, path: path.flatMap(corner), radius, amountAt: () => 1 });
}

/** Two holes meet at an angle, where the view would draw a bend: two more points hold it close to the corner. */
function corner(point: Vector, i: number, path: readonly Vector[]): Vector[] {
  const [before, after] = [path[i - 1], path[i + 1]];
  return before && after ? [towards(point, before), point, towards(point, after)] : [point];
}

function towards(from: Vector, to: Vector): Vector {
  const way = to.map((end, axis) => end - (from[axis] ?? 0));
  const part = Math.min(0.4, 3 / Math.hypot(...way));
  const [x = 0, y = 0, z = 0] = way;
  return [from[0] + x * part, from[1] + y * part, from[2] + z * part];
}
