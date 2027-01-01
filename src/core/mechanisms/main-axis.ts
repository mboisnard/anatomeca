import type { Placement } from '../machine.ts';
import type { Vector } from '../vector.ts';

/** Every machine is drawn with its main axis along x. */
export const MAIN_AXIS: Vector = [1, 0, 0];

/** Somewhere, turned by an angle in radians around a line that follows the main axis. */
export function turned(angle: number, position: Vector = [0, 0, 0]): Required<Pick<Placement, 'position' | 'rotation'>> {
  return { position, rotation: { axis: MAIN_AXIS, angle } };
}
