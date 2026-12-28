import type { Cut } from '../../core/machine.ts';
import type { PartId } from './parts.ts';

/** Along the four cylinders, seen from the front. Shafts, pistons, valves and plugs stay whole, as on a drawing. */
export const cut: Cut<PartId> = {
  at: [0, 0, 0],
  towards: [0, 0, 1],
  from: [-0.35, 0.2, 1],
  parts: [
    'block',
    'main-bearing-caps',
    'oil-sump',
    'front-seal-flange',
    'rear-seal-flange',
    'head-gasket',
    'cylinder-head',
    'camshaft-cover',
    'distributor',
    'distributor-rotor',
    'ignition-leads',
    'oil-filter',
    'belt-cover',
    'alternator',
    'alternator-rotor',
    'coolant-pump',
    'coolant-pump-impeller',
    'coolant-outlet',
    'bypass-hose',
    'v-belt',
  ],
};
