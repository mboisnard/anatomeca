import type { Placement, Pose } from '../../core/machine.ts';
import type { MachineState } from '../../core/state.ts';
import { add, cross, dot, normalize, rotationTo, scale, type Vector } from '../../core/vector.ts';
import { inputJoint, outputJoint, wheelJoint } from './layout.ts';
import { HALFWAY, pinsAt, SLANTED, STRAIGHT, wheelJointAt } from './motion.ts';
import type { PartId } from './parts.ts';

const BACKWARDS = scale(STRAIGHT, -1);
const UPWARDS = scale(SLANTED, -1);

/** Every shape is drawn around its joint, with its shaft along x and its first pin along y. */
export function pose({ driveAngle }: MachineState): Pose<PartId> {
  const { input, propeller, output } = pinsAt(driveAngle);
  const propellerPlace = { position: inputJoint, rotation: rotationTo(SLANTED, propeller) };
  /** Which way each fork opens, and its pin. The two end yokes hold theirs with straps, the shaft with snap rings. */
  const strapped = [
    { joint: inputJoint, back: BACKWARDS, pin: input },
    { joint: outputJoint, back: STRAIGHT, pin: output },
  ];
  const ringed = [
    { joint: inputJoint, back: SLANTED, pin: propeller },
    { joint: outputJoint, back: UPWARDS, pin: propeller },
  ];
  const [inputCross, outputCross] = [cross(input, propeller), cross(propeller, output)];

  return {
    'input-yoke': { position: inputJoint, rotation: rotationTo(BACKWARDS, input) },
    'slip-yoke': propellerPlace,
    'dust-cap': propellerPlace,
    'tube-shaft': propellerPlace,
    'tube': propellerPlace,
    'tube-yoke': { position: outputJoint, rotation: rotationTo(UPWARDS, propeller) },
    'output-yoke': { position: outputJoint, rotation: rotationTo(STRAIGHT, output) },
    'cross': [
      { position: inputJoint, rotation: rotationTo(inputCross, input) },
      { position: outputJoint, rotation: rotationTo(outputCross, propeller) },
    ],
    'bearing-cup': [...strapped, ...ringed].flatMap(bothEnds),
    'needles': [strapped, ringed].flatMap((forks) => (
      forks.map((fork, i) => ({ ...fork, back: between(fork.back, i ? outputCross : inputCross) }))
    )).flatMap(bothEnds),
    'strap': strapped.flatMap(bothEnds),
    'snap-ring': ringed.flatMap(bothEnds),
    ...wheelPose(driveAngle),
  };
}

function wheelPose(driveAngle: number): Pose<PartId> {
  const { inner, cage, outer, balls } = wheelJointAt(driveAngle);
  const onInput = { position: wheelJoint, rotation: rotationTo(STRAIGHT, inner) };
  return {
    'wheel-shaft': onInput,
    'inner-race': onInput,
    'cage': { position: wheelJoint, rotation: rotationTo(HALFWAY, cage) },
    'ball': balls.map((ball) => ({ position: add(wheelJoint, ball) })),
    'outer-race': { position: wheelJoint, rotation: rotationTo(SLANTED, outer) },
  };
}

interface Fork {
  joint: Vector;
  /** From the joint to the shaft of the fork. */
  back: Vector;
  pin: Vector;
}

/** What a fork holds at each end of its pin. */
function bothEnds({ joint, back, pin }: Fork): Placement[] {
  return [pin, scale(pin, -1)].map((end) => ({ position: joint, rotation: rotationTo(back, end) }));
}

/** Rollers move half as much as the cup that turns around them: they stay between the cup and the cross. */
function between(back: Vector, across: Vector): Vector {
  const sameSide = dot(back, across) < 0 ? scale(across, -1) : across;
  return normalize(add(back, sameSide));
}
