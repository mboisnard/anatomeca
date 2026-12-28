import { cylinderX, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { BLOCK_END } from './block.ts';
import { FLANGE_RADIUS } from './bottom-end.ts';

/** Along the engine, from the face of the block to the open end, past the ring gear. */
const [FACE, END] = [BLOCK_END + 0.1, 283];
const WALL = 7;
const INSIDE = facts.flywheelDiameter.value / 2 + 8;

/**
 * Bolted to the end of the block, it closes the crankcase around the crankshaft and surrounds the flywheel. Measured on
 * the longitudinal section, p. B2: no document shows it from behind, so it is drawn round.
 */
export function flywheelHousing(): Solid {
  const seal = FLANGE_RADIUS + 0.4;
  const casting = turnedX([
    [seal, FACE],
    [INSIDE + WALL, FACE],
    [INSIDE + WALL, END],
    [INSIDE, END],
    [INSIDE, FACE + WALL + 10],
    [INSIDE - 10, FACE + WALL],
    [seal + 20, FACE + WALL],
    [seal + 12, FACE + 18],
    [seal, FACE + 18],
  ]);
  const bolts = Array.from({ length: 8 }, (_, i) => (
    cylinderX(6.5, FACE + WALL - 1, FACE + WALL + 5, { y: 78 }).rotate([(i + 0.5) * 45, 0, 0])));
  return union(casting, ...bolts);
}
