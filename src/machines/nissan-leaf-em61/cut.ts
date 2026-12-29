import type { Cut } from '../../core/machine.ts';
import type { PartId } from './parts.ts';

/** Through the shaft of the motor and just above that of the wheels. What turns stays whole. */
export const cut: Cut<PartId> = {
  at: [0, 0, 0],
  towards: [0, 1, -0.09],
  from: [-0.2, 1, 0.6],
  parts: [
    'housing',
    'front-plate',
    'rear-cover',
    'terminal-lid',
    'resolver-cap',
    'cover-seal',
    'inner-case',
    'outer-case',
    'case-screws',
    'ground-brush',
    'seals',
    'bearing-retainer',
    'stator-core',
    'phase-a',
    'phase-b',
    'phase-c',
    'connection-ring',
    'power-cable',
    'resolver-stator',
  ],
};
