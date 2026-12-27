import type { Cut } from '../../core/machine.ts';
import type { PartId } from './parts.ts';

/** Through the primary shaft, seen from the back of the car. The shafts and the wheels stay whole, as on a drawing. */
export const cut: Cut<PartId> = {
  at: [0, 0, 0],
  towards: [0, 0.45, 1],
  from: [-0.25, 0.75, 1],
  parts: ['gear-casing', 'clutch-casing', 'end-cover', 'joint-screws', 'seals'],
};
