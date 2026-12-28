import type { Placement } from '../machine.ts';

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
