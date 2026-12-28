import type { Placement } from '../machine.ts';
import type { Vector } from '../vector.ts';

/**
 * Leans to its bank, in radians from the top, what was placed for an upright chamber. All that turns there must do it
 * around the main axis.
 */
export function leanToBank(lean: number, { position: [x, y, z] = [0, 0, 0], rotation }: Placement): Placement {
  const [cosine, sine] = [Math.cos(lean), Math.sin(lean)];
  return {
    position: [x, y * cosine - z * sine, y * sine + z * cosine],
    rotation: { axis: [1, 0, 0], angle: lean + (rotation?.angle ?? 0) },
  };
}

/**
 * Where a point of a bank is in the engine, from its height along the bank and its distance towards the outside of the
 * engine: that way is the same for both banks, which are the mirror image of each other.
 */
export function inBank(lean: number, [x, up, out]: Vector): Vector {
  const [cosine, sine] = [Math.cos(lean), Math.sin(lean)];
  return [x, up * cosine - Math.sign(lean) * out * sine, up * sine + Math.sign(lean) * out * cosine];
}

/**
 * Turns to one side of the engine what was drawn with its front at +z, and then leans it, in radians from the top. A
 * part of the other side is the same, turned by half a turn: its two ends along the engine have to be alike.
 */
export function facing(side: 1 | -1, angle: number, position: Vector): Required<Pick<Placement, 'position' | 'rotation'>> {
  return {
    position,
    rotation: side > 0
      ? { axis: [1, 0, 0], angle }
      : { axis: [0, Math.cos(angle / 2), Math.sin(angle / 2)], angle: Math.PI },
  };
}
