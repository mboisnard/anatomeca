import type { Cut } from '../../core/machine.ts';
import { cylinderPosition } from './layout.ts';
import type { PartId } from './parts.ts';

/**
 * Across the engine, along the axis of cylinder 1, seen from the flywheel, which goes away. The saw passes in front of
 * the fan: the way of the air shows from the fan to the fins. The other bank stands nearer, so it is sawn off its axis.
 */
export const cut: Cut<PartId> = {
  at: [cylinderPosition(1), 0, 0],
  towards: [1, 0, 0],
  from: [1, 0.2, 0.28],
  parts: [
    'right-crankcase',
    'left-crankcase',
    'main-bearings',
    'crankshaft-seal',
    'flywheel',
    'cylinder',
    'cylinder-studs',
    'cylinder-head',
    'head-nuts',
    'rocker-cover',
    'cover-clip',
    'pushrod-tube',
    'fan-housing',
    'cylinder-jacket',
    'oil-cooler',
    'cooler-box',
    'heat-exchangers',
  ],
};
