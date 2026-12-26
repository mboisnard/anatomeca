import { toRadians } from '../../core/angle.ts';
import { drivenPin, speedRatio } from '../../core/mechanisms/universal-joint.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

const BEND = toRadians(facts.bend.value);

/** Where each shaft points, from the input to the output. The output is parallel to the input. */
export const STRAIGHT: Vector = [1, 0, 0];
export const SLANTED: Vector = [Math.cos(BEND), -Math.sin(BEND), 0];

/** The pin that each shaft holds in its fork. The two forks of the propeller shaft are in the same plane. */
export interface Pins {
  input: Vector;
  propeller: Vector;
  output: Vector;
}

export function pinsAt(driveAngle: number): Pins {
  const input: Vector = [0, Math.cos(driveAngle), Math.sin(driveAngle)];
  const propeller = drivenPin(SLANTED, input);
  return { input, propeller, output: drivenPin(STRAIGHT, propeller) };
}

/** Revolutions per minute of the propeller shaft. */
export function propellerSpeed(driveAngle: number): number {
  return facts.inputSpeed.value * speedRatio(BEND, driveAngle);
}

/** The second joint divides by what the first one multiplied, since both have the same angle. */
export function outputSpeed(driveAngle: number): number {
  return propellerSpeed(driveAngle) / speedRatio(BEND, driveAngle);
}
