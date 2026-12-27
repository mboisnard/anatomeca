import type { MachineState } from '../../core/state.ts';
import type { Gear } from './gears.ts';
import { shiftAt } from './motion.ts';
import type { PartId } from './parts.ts';
import { STAGES } from './shift.ts';

/** What stands between the primary shaft and the secondary shaft. */
const BETWEEN: Readonly<Record<Exclude<Gear, 'neutral'>, readonly PartId[]>> = {
  first: ['first-primary', 'first-secondary', 'first-second-sleeve', 'first-second-hub'],
  second: ['second-primary', 'second-secondary', 'first-second-sleeve', 'first-second-hub'],
  third: ['third-primary', 'third-secondary', 'third-fourth-sleeve', 'third-fourth-hub'],
  fourth: ['fourth-primary', 'fourth-secondary', 'third-fourth-sleeve', 'third-fourth-hub'],
  fifth: ['fifth-hub', 'fifth-sleeve', 'fifth-primary', 'fifth-secondary'],
  reverse: ['reverse-primary', 'reverse-idler', 'third-fourth-sleeve', 'third-fourth-hub'],
};
/** The end of the way is the same in every gear. */
const OUTPUT = [
  'secondary-shaft',
  'differential-ring',
  'differential-case',
  'cross-pin',
  'planet',
  'left-side-gear',
  'right-side-gear',
] as const satisfies readonly PartId[];

/** From the engine to both wheels of the car. In neutral, it goes no further than the primary shaft. */
export function pathIn(gear: Gear): readonly PartId[] {
  return gear === 'neutral' ? ['primary-shaft'] : ['primary-shaft', ...BETWEEN[gear], ...OUTPUT];
}

/** Nothing goes through while the clutch is open. */
export function pathAt(state: MachineState): readonly PartId[] {
  const { from, to, progress } = shiftAt(state);
  if (progress < STAGES.declutch[1]) return pathIn(from);
  return pathIn(progress < STAGES.resume[0] ? 'neutral' : to);
}
