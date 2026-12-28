import type { Machine } from '../core/machine.ts';
import type { MachineState } from '../core/state.ts';
import type { Step } from '../core/story.ts';

/** What surrounds the mechanism: as it is, in glass, or sawn open. The path leaves only what carries the torque. */
export type Casings = 'whole' | 'glass' | 'cut' | 'path';

export interface Focus {
  /** What the path depends on. */
  state?: MachineState;
  casings: Casings;
  /** Shown alone, even within a step. */
  selected: string | null;
  /** The step of the scenario on screen. It decides what is seen through and where the camera is. */
  step?: Step | undefined;
}

/** What the visitor looks at stays solid, the rest turns to glass so that nothing hides it. */
export function isFaded(machine: Machine, id: string, { casings, selected, state, step }: Focus): boolean {
  if (selected !== null) return id !== selected;
  if (step) return !step.parts.includes(id);
  if (casings === 'path') return state !== undefined && machine.pathAt?.(state).includes(id) === false;
  return casings === 'glass' && isCasing(machine, id);
}

/** A step only opens the parts that it names. A chosen part stays sawn, so that a visitor can look into it. */
export function isCut(machine: Machine, id: string, { casings, selected, step }: Focus): boolean {
  if (selected !== null && selected !== id) return false;
  if (step) return step.sawn?.includes(id) === true;
  return casings === 'cut' && machine.cut?.parts.includes(id) === true;
}

/** A click goes through the casings in glass, and reaches any other part: the visitor goes from one to the next. */
export function isPickable(machine: Machine, id: string, focus: Focus): boolean {
  return !isFaded(machine, id, focus) || (!focus.step && !isCasing(machine, id));
}

function isCasing(machine: Machine, id: string): boolean {
  return machine.parts[id]?.casing === true;
}
