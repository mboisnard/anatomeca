import type { Machine } from '../core/machine.ts';
import type { Step } from '../core/story.ts';

/** What surrounds the mechanism: as it is, in glass, or sawn open. */
export type Casings = 'whole' | 'glass' | 'cut';

export interface Focus {
  casings: Casings;
  /** Shown alone, even within a step. */
  selected: string | null;
  /** The step of the scenario on screen. It decides what is seen through and where the camera is. */
  step?: Step | undefined;
}

/** What the visitor looks at stays solid, the rest turns to glass so that nothing hides it. */
export function isFaded(machine: Machine, id: string, { casings, selected, step }: Focus): boolean {
  if (selected !== null) return id !== selected;
  if (step) return !step.parts.includes(id);
  return casings === 'glass' && isCasing(machine, id);
}

/** A step shows whole parts. A chosen part stays sawn, so that a visitor can look into it. */
export function isCut(machine: Machine, id: string, { casings, selected, step }: Focus): boolean {
  if (casings !== 'cut' || step || (selected !== null && selected !== id)) return false;
  return machine.cut?.parts.includes(id) === true;
}

/** A click goes through the casings in glass, and reaches any other part: the visitor goes from one to the next. */
export function isPickable(machine: Machine, id: string, focus: Focus): boolean {
  return !isFaded(machine, id, focus) || (!focus.step && !isCasing(machine, id));
}

function isCasing(machine: Machine, id: string): boolean {
  return machine.parts[id]?.casing === true;
}
