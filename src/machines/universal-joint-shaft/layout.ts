import { add, scale, type Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { SLANTED } from './motion.ts';

/**
 * Millimetres. The origin is in the middle of the propeller shaft, x goes from the input to the output, y up. Along the
 * propeller shaft, the distances start at the first joint.
 */
export const splineEnd = facts.plugDistance.value + facts.slip.value;
export const tubeStart = splineEnd + facts.tubeShaftLength.value;
export const tubeEnd = tubeStart + facts.tubeLength.value;
const jointSpacing = tubeEnd + facts.tubeYokeLength.value;

/** The centres of the two universal joints. */
export const inputJoint: Vector = scale(SLANTED, -jointSpacing / 2);
export const outputJoint: Vector = scale(SLANTED, jointSpacing / 2);

/** The centre of the constant-velocity joint, in the free corner below the propeller shaft. */
export const wheelJoint: Vector = add(
  scale(inputJoint, 1 / (2 * 2)),
  [0, -facts.yokeWidth.value - facts.ballJointDiameter.value, 0],
);
