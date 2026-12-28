import type { Cut } from '../../core/machine.ts';
import { journalPositions } from './layout.ts';
import type { PartId } from './parts.ts';

const [FIRST_JOURNAL = 0] = journalPositions;

/**
 * Across both banks, seen from the belts, as on the section of the workshop manual. The saw passes between the two rods
 * of the first journal, so this one shows that they share it. What drives the camshafts goes away with the front.
 */
export const cut: Cut<PartId> = {
  at: [FIRST_JOURNAL, 0, 0],
  towards: [-1, 0, 0],
  from: [-1, 0.22, 0.3],
  parts: [
    'block',
    'cylinder-liner',
    'crankshaft',
    'main-bearing-caps',
    'lower-housing',
    'cylinder-head',
    'head-gasket',
    'camshaft',
    'camshaft-cover',
    'crankshaft-gear',
    'timing-shaft',
    'camshaft-pulley',
    'timing-belt',
    'tensioner',
    'timing-case',
    'belt-cover',
    'intake-manifold',
    'plenum',
    'crankshaft-pulley',
    'coolant-pump',
    'coolant-pump-impeller',
    'alternator',
    'alternator-rotor',
    'v-belt',
  ],
};
