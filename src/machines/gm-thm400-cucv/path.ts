import { settle } from '../../core/selector.ts';
import type { MachineState } from '../../core/state.ts';
import type { Gear } from './gears.ts';
import { selector, shiftOf } from './motion.ts';
import type { PartId } from './parts.ts';
import { pullingGear } from './shift.ts';

const INPUT = ['converter-cover', 'converter-pump', 'turbine', 'turbine-shaft', 'forward-housing'] as const;
const FORWARD_CLUTCH = [
  'forward-steel-plate',
  'forward-faced-plate',
  'forward-hub',
  'main-shaft',
  'rear-ring',
] as const;
const DIRECT_CLUTCH = ['direct-hub', 'direct-faced-plate', 'direct-steel-plate', 'direct-housing', 'sun-shaft'] as const;
const OUTPUT = ['rear-planet', 'output-carrier', 'output-shaft'] as const;

/** From the engine to the output, with what each gear leans on: a set only pushes one member if another one holds. */
const PATHS: Readonly<Record<Gear, readonly PartId[]>> = {
  neutral: INPUT,
  first: [
    ...INPUT,
    ...FORWARD_CLUTCH,
    ...OUTPUT,
    'sun-gear',
    'front-planet',
    'reaction-carrier',
    'low-rollers',
    'centre-support',
  ],
  second: [
    ...INPUT,
    ...FORWARD_CLUTCH,
    ...OUTPUT,
    'sun-gear',
    'sun-shaft',
    'direct-housing',
    'intermediate-rollers',
    'intermediate-race',
    'intermediate-faced-plate',
    'intermediate-steel-plate',
  ],
  third: [...INPUT, ...FORWARD_CLUTCH, ...DIRECT_CLUTCH, ...OUTPUT, 'sun-gear'],
  reverse: [
    ...INPUT,
    ...DIRECT_CLUTCH,
    'sun-gear',
    'front-planet',
    'reaction-carrier',
    'rear-band',
    'output-carrier',
    'output-shaft',
  ],
};

export function pathIn(gear: Gear): readonly PartId[] {
  return PATHS[gear];
}

export function pathAt({ driveAngle, selection = settle(selector, driveAngle) }: MachineState): readonly PartId[] {
  return PATHS[pullingGear(shiftOf(selection))];
}
