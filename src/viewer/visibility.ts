import type { Machine } from '../core/machine.ts';
import type { Step } from '../core/story.ts';

export interface Focus {
  seeThrough: boolean;
  /** Shown alone, even within a step. */
  selected: string | null;
  /** The step of the scenario on screen. It decides what is seen through and where the camera is. */
  step?: Step | undefined;
}

/** What the visitor looks at stays solid, the rest turns to glass so that nothing hides it. */
export function isFaded(machine: Machine, id: string, { seeThrough, selected, step }: Focus): boolean {
  if (selected !== null) return id !== selected;
  if (step) return !step.parts.includes(id);
  return seeThrough && isCasing(machine, id);
}

/** A click goes through the casings in glass, and reaches any other part: the visitor goes from one to the next. */
export function isPickable(machine: Machine, id: string, focus: Focus): boolean {
  return !isFaded(machine, id, focus) || (!focus.step && !isCasing(machine, id));
}

function isCasing(machine: Machine, id: string): boolean {
  return machine.parts[id]?.casing === true;
}
