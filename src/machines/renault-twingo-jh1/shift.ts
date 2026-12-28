import type { Stage } from '../../core/stage.ts';

/** What a change of gear goes through. The order is that of a real gearbox, the lengths let the eye follow. */
export const STAGES = {
  /** The clutch opens. */
  declutch: [0, 0.1],
  /** The sleeve lets go of the old gear. */
  release: [0.1, 0.25],
  /** The sleeve of the new gear pushes the ring against its cone. */
  approach: [0.25, 0.3],
  /** The cones rub, until both sides turn at the same speed. */
  match: [0.3, 0.6],
  /** The free wheel turns by the last fraction of a tooth: the teeth face the gaps. */
  align: [0.6, 0.66],
  /** The sleeve goes over the teeth of the new gear. */
  engage: [0.66, 0.78],
  /** The clutch closes. */
  resume: [0.78, 1],
} as const satisfies Record<string, Stage>;

/** How far the drive turns during a change of gear, in radians. */
export const SHIFT_ANGLE = 6 * Math.PI;
