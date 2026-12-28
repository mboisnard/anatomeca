/** A part of a passage that goes from 0 to 1. */
export type Stage = readonly [start: number, end: number];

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
