import type { Cut } from '../../core/machine.ts';
import { journalPositions } from './layout.ts';
import type { PartId } from './parts.ts';

const [, , THIRD_JOURNAL = 0] = journalPositions;

/**
 * Across both banks, seen from the belts, as on the section of p. 15 of the course. The saw passes through the middle
 * of the third journal, where it also opens both turbines: the hot side of the engine is all in one picture.
 */
export const cut: Cut<PartId> = {
  at: [THIRD_JOURNAL, 0, 0],
  towards: [-1, 0, 0],
  from: [-1, 0.22, 0.3],
  parts: [
    'block',
    'crankshaft',
    'main-bearing-shells',
    'main-bearing-caps',
    'vibration-damper',
    'front-cover',
    'upper-sump',
    'lower-sump',
    'oil-pump',
    'oil-pump-sprocket',
    'oil-pump-chain',
    'oil-pump-chain-rails',
    'right-head-gasket',
    'left-head-gasket',
    'right-cylinder-head',
    'left-cylinder-head',
    'right-camshaft-housing',
    'left-camshaft-housing',
    'inlet-camshaft',
    'exhaust-camshaft',
    'intermediate-gear',
    'right-exhaust-manifold',
    'left-exhaust-manifold',
    'right-turbine-housing',
    'left-turbine-housing',
    'bearing-housing',
    'right-compressor-housing',
    'left-compressor-housing',
    'air-pipe',
    'right-charge-pipe',
    'left-charge-pipe',
    'connecting-pipe',
    'charge-air-cooler',
    'right-cold-pipe',
    'left-cold-pipe',
    'throttle',
    'right-intake-manifold',
    'left-intake-manifold',
    'fuel-rail',
  ],
};
