import type { Gear } from './gears.ts';

/** On its way from one gear to another. Both are the same when nothing changes. */
export interface Shift {
  from: Gear;
  to: Gear;
  /** From 0 to 1. */
  progress: number;
}

type Stage = readonly [start: number, end: number];

/** What a change of gear goes through. The order is that of a real gearbox, the lengths let the eye follow. */
export const STAGES = {
  /** The clutch opens. */
  declutch: [0, 0.1],
  /** The sleeve lets go of the old gear. */
  release: [0.1, 0.25],
  /** The cones rub, until both sides turn at the same speed. */
  match: [0.25, 0.6],
  /** The free wheel turns by the last fraction of a tooth, so that the teeth face the gaps. */
  align: [0.6, 0.66],
  /** The sleeve goes over the teeth of the new gear. */
  engage: [0.66, 0.78],
  /** The clutch closes. */
  resume: [0.78, 1],
} as const satisfies Record<string, Stage>;

/** How far the drive turns during a change of gear, in radians. */
export const SHIFT_ANGLE = 6 * Math.PI;

/** From 0 to 1, without a jolt at either end. */
export function doneAt(stage: Stage, progress: number): number {
  const t = shareOf(stage, progress);
  return t * t * (3 - 2 * t);
}

/** The area under `doneAt`: how far something has gone whose speed follows it. */
export function travelledAt(stage: Stage, progress: number): number {
  const [start, end] = stage;
  const t = shareOf(stage, progress);
  return (end - start) * (t ** 3 - t ** 4 / 2) + Math.max(0, progress - end);
}

function shareOf([start, end]: Stage, progress: number): number {
  return Math.min(1, Math.max(0, (progress - start) / (end - start)));
}
