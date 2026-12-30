import type { Cut } from '../../core/machine.ts';
import type { PartId } from './parts.ts';

/** Along the four cylinders, seen from the camshaft. What moves and the spark plugs stay whole, as on a drawing. */
export const cut: Cut<PartId> = {
  at: [0, 0, 0],
  towards: [0, 0, 1],
  from: [-0.35, 0.2, 1],
  parts: [
    'block',
    'cylinder-liner',
    'main-bearing-caps',
    'crankshaft-seal',
    'oil-sump',
    'timing-cover',
    'head-gasket',
    'cylinder-head',
    'rocker-cover',
    'distributor',
    'ignition-leads',
    'fuel-pump',
    'oil-filter',
    'oil-pump',
    'water-pump',
  ],
};
