import { toRadians } from '../../core/angle.ts';
import { mesh, polar } from '../../core/mechanisms/gear-pair.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

/**
 * The shaft of the motor is the main axis, x goes to the reducer and y up. The front of the car is towards z: the axle
 * is behind the motor. Angles around a shaft start from the top and go to the front.
 */
const BACKWARDS = -Math.PI / 2;
const motor: Vector = [0, 0, 0];
const intermediate = polar(facts.motorToIntermediate.value, BACKWARDS - toRadians(facts.intermediateDrop.value));

export const axes = {
  motor,
  intermediate,
  axle: polar(facts.intermediateToAxle.value, BACKWARDS + toRadians(facts.axleRise.value), intermediate),
} as const satisfies Record<string, Vector>;

const HELIX = toRadians(facts.helix.value);

const [motorPinion, intermediateWheel] = mesh(
  [facts.motorPinionTeeth.value, facts.intermediateWheelTeeth.value],
  [axes.motor, axes.intermediate],
  HELIX,
);
/** Both wheels of the intermediate shaft lean the same way: their pushes along the shaft work against each other. */
const [outputPinion, ringGear] = mesh(
  [facts.outputPinionTeeth.value, facts.ringTeeth.value],
  [axes.intermediate, axes.axle],
  -HELIX,
);

export const wheels = { motorPinion, intermediateWheel, outputPinion, ringGear } as const;
