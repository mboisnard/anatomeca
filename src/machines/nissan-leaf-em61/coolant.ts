import { toRadians } from '../../core/angle.ts';
import type { Vector } from '../../core/vector.ts';
import { at } from './coils.ts';
import { facts } from './facts.ts';

/**
 * The way of the coolant in the wall of the jacket: three channels side by side, one after the other. The laboratory
 * gives their number and their size. Where they start and stop is a guess that suits the two pipes on its photo.
 */
const INNER = 106;
export const CHANNEL = {
  inner: INNER,
  outer: INNER + facts.channelHeight.value,
  half: facts.channelWidth.value / 2,
} as const;
export const CHANNELS = [-46, 0, 46] as const;
const [REAR, MIDDLE, FRONT] = CHANNELS;
/** The wall that makes the coolant go round, and the openings to the next channel on each side of it. In degrees. */
export const WALL = { from: 32, to: 42 } as const;
export const PORTS = [
  { between: [REAR, MIDDLE], angle: 21 },
  { between: [MIDDLE, FRONT], angle: 53 },
] as const;
/** The pipes stick out of the jacket up to this distance from the shaft. */
const PIPE_END = 168;
export const [INLET, OUTLET] = [{ x: REAR, angle: 62 }, { x: FRONT, angle: 12 }] as const;

const HALFWAY = (CHANNEL.inner + CHANNEL.outer) / 2;

/** Around the jacket in one channel, between two angles in degrees. */
function round(x: number, from: number, to: number): Vector[] {
  return Array.from({ length: 24 }, (_, i) => at(x, HALFWAY, toRadians(from + (i / 23) * (to - from))));
}

/** From the pipe near the cover to the one near the reducer. */
export const coolantWay: readonly Vector[] = [
  at(INLET.x, PIPE_END, toRadians(INLET.angle)),
  at(INLET.x, HALFWAY + 15, toRadians(INLET.angle)),
  ...round(REAR, INLET.angle, 360 + PORTS[0].angle),
  ...round(MIDDLE, 360 + PORTS[0].angle, PORTS[1].angle),
  ...round(FRONT, PORTS[1].angle, 360 + OUTLET.angle),
  at(OUTLET.x, HALFWAY + 15, toRadians(OUTLET.angle)),
  at(OUTLET.x, PIPE_END, toRadians(OUTLET.angle)),
];
