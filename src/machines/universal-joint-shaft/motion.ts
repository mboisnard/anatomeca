import { toRadians } from '../../core/angle.ts';
import { ballCenter } from '../../core/mechanisms/ball-joint.ts';
import { drivenPin, speedRatio } from '../../core/mechanisms/universal-joint.ts';
import { add, cross, scale, type Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

const BEND = toRadians(facts.bend.value);

/** Where each shaft points, from the input to the output. The output is parallel to the input. */
export const STRAIGHT: Vector = [1, 0, 0];
export const SLANTED: Vector = [Math.cos(BEND), -Math.sin(BEND), 0];
const SIDEWAYS: Vector = [0, 0, 1];

/** The pin that each shaft holds in its fork. The two forks of the propeller shaft are in the same plane. */
export interface Pins {
  input: Vector;
  propeller: Vector;
  output: Vector;
}

export function pinsAt(driveAngle: number): Pins {
  const input = turnedAround(STRAIGHT, driveAngle);
  const propeller = drivenPin(SLANTED, input);
  return { input, propeller, output: drivenPin(STRAIGHT, propeller) };
}

/** Revolutions per minute of the propeller shaft. */
export function propellerSpeed(driveAngle: number): number {
  return facts.inputSpeed.value * speedRatio(BEND, driveAngle);
}

/** Of the grooves that hold the balls. */
const TRACKS = {
  radius: facts.trackRadius.value,
  offset: facts.trackRadius.value * facts.trackOffsetRatio.value,
};
const BALL_SPACING = toRadians(facts.ballSpacing.value);
const BALLS = Math.round((2 * Math.PI) / BALL_SPACING);

/** The constant-velocity joint turns with the input shaft, at the same angle. The balls are placed from its centre. */
export interface WheelJoint {
  inner: Vector;
  cage: Vector;
  outer: Vector;
  balls: readonly Vector[];
}

/** Where the cage points: halfway between the two shafts. */
export const HALFWAY: Vector = [Math.cos(BEND / 2), -Math.sin(BEND / 2), 0];

export function wheelJointAt(driveAngle: number): WheelJoint {
  return {
    inner: turnedAround(STRAIGHT, driveAngle),
    cage: turnedAround(HALFWAY, driveAngle),
    outer: turnedAround(SLANTED, driveAngle),
    balls: Array.from({ length: BALLS }, (_, i) => ballCenter(
      { input: STRAIGHT, output: SLANTED },
      turnedAround(SLANTED, driveAngle + i * BALL_SPACING),
      TRACKS,
    )),
  };
}

/** A direction square to a shaft, after it turned by this angle. It starts upright. */
function turnedAround(shaft: Vector, angle: number): Vector {
  return add(scale(cross(SIDEWAYS, shaft), Math.cos(angle)), scale(SIDEWAYS, Math.sin(angle)));
}
