import type { Selection } from './selector.ts';

/** All that a pose, a fluid or a light may depend on. */
export interface MachineState {
  /** Radians. */
  driveAngle: number;
  /** Only for a machine that has a selector. */
  selection?: Selection | undefined;
}
