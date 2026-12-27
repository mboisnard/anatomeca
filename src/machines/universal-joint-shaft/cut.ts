import type { Cut } from '../../core/machine.ts';
import type { PartId } from './parts.ts';

/** Along the shafts, seen from the front. The crosses, the needles, the balls and the solid shafts stay whole. */
export const cut: Cut<PartId> = {
  at: [0, 0, 0],
  towards: [0, 0, 1],
  from: [-0.25, 0.25, 1],
  parts: [
    'input-yoke',
    'slip-yoke',
    'dust-cap',
    'tube',
    'tube-yoke',
    'output-yoke',
    'bearing-cup',
    'snap-ring',
    'strap',
    'cage',
    'inner-race',
    'outer-race',
  ],
};
