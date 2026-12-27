import type { Citations } from './source.ts';
import type { MachineState } from './state.ts';
import type { Vector } from './vector.ts';

/** What the camera frames. */
export interface Look {
  center: Vector;
  /** Millimetres around the centre that must stay in the picture. */
  radius: number;
  /** From the centre to the camera, whatever its length. */
  from: Vector;
}

/** One idea of the scenario that explains the machine. Its words are in the `locales` of the machine. */
export interface Step<PartId extends string = string> {
  id: string;
  /** The drive angles between which the machine moves, in radians. They can go past the cycle. */
  span: readonly [from: number, to: number];
  /** The setting that the step opens on, and the one it goes to. The first of the selector when absent. */
  settings?: readonly [from: string, to: string];
  /** What the step is about: every other part fades. */
  parts: readonly PartId[];
  /** The question of the step is answered by touching one of these parts, all among `parts`. */
  answers?: readonly PartId[];
  /** The whole machine when absent. */
  look?: Look;
  citations: Citations;
}

/** From the first idea to the last. A machine always has one. */
export type Story<PartId extends string = string> = readonly [Step<PartId>, ...Step<PartId>[]];

/** What fills a chamber or runs through a pipe. Each tone has one colour, in the 3D view and in the page. */
export type Tone = 'air' | 'fresh' | 'squeezed' | 'burning' | 'spent';

/** A fluid on its way: a gas, a coolant, an oil. */
export interface Flow {
  tone: Tone;
  /** The points it goes through, in order. */
  path: readonly Vector[];
  /** Of the stream, in millimetres. */
  radius: number;
  /** From 0 when nothing passes to 1 at the most. */
  amountAt: (state: MachineState) => number;
}

/** A brief light, such as a spark. */
export interface Flash {
  position: Vector;
  /** Millimetres. */
  radius: number;
  /** From 0 to 1. */
  brightnessAt: (state: MachineState) => number;
}
