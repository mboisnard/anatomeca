import { toDegrees, wrapAngle } from '../../core/angle.ts';
import type { Flash, Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { exhaustLift, inletLift } from './facts.ts';
import { cylinderPosition, CYLINDERS, headFace, sparkPlugPlacement, valvePosition } from './layout.ts';
import { CYCLE, cylinderAngle, VALVE_KINDS, valveLift, type ValveKind } from './motion.ts';

const HIGHEST = { inlet: highest(inletLift.points), exhaust: highest(exhaustLift.points) };

/** Every port opens at the back of the head, on the side opposite the plugs. Its bend is drawn by eye. */
function portPath(kind: ValveKind, cylinder: number): Vector[] {
  const x = valvePosition(kind, cylinder);
  const inwards: Vector[] = [
    [x, headFace + 44, -150],
    [x, headFace + 38, -80],
    [x, headFace + 30, -36],
    [x, headFace + 14, -8],
    [x, headFace - 8, 4],
    [(x + cylinderPosition(cylinder)) / 2, headFace - 42, 0],
  ];
  return kind === 'inlet' ? inwards : inwards.reverse();
}

/** The mixture on its way in and the burnt gases on their way out, as long as their valve is open. */
export const flows: readonly Flow[] = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind): Flow => ({
  tone: kind === 'inlet' ? 'fresh' : 'spent',
  path: portPath(kind, cylinder),
  radius: 11,
  amountAt: ({ driveAngle }) => valveLift(kind, cylinder, driveAngle) / HIGHEST[kind],
})));

/** Degrees of crankshaft during which the spark can be seen. The real one is over in much less. */
const SPARK_LASTS = 14;

/** Drawn with the piston at the top. The real spark comes slightly before. */
export const sparks: readonly Flash[] = CYLINDERS.map((cylinder) => ({
  position: sparkPlugPlacement(cylinder).position,
  radius: 26,
  brightnessAt: ({ driveAngle }) => (
    Math.max(0, 1 - Math.abs(toDegrees(wrapAngle(cylinderAngle(cylinder, driveAngle), CYCLE))) / SPARK_LASTS)),
}));

function highest(points: readonly (readonly [number, number])[]): number {
  return Math.max(...points.map(([, lift]) => lift));
}
