import { scale, type Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { SLANTED } from './motion.ts';

/** Millimetres. The origin is in the middle of the propeller shaft, x goes from the input to the output, y up. */
const HALF_SHAFT = facts.jointSpacing.value / 2;

/** The centres of the two joints. */
export const inputJoint: Vector = scale(SLANTED, -HALF_SHAFT);
export const outputJoint: Vector = scale(SLANTED, HALF_SHAFT);
