import { toDegrees, toRadians, wrapAngle } from '../../core/angle.ts';
import type { Flash, Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { exhaustLift, inletLift } from './facts.ts';
import { cylinderPosition, CYLINDERS, headFace, sparkPlugPlacement, valvePosition } from './layout.ts';
import { CYCLE, cylinderAngle, VALVE_KINDS, valveLift, type ValveKind } from './motion.ts';
import { exhaustArm, HEAD_BACK, intakePipe, OUTLET, PLENUM, portCenter } from './passages.ts';

const HIGHEST = { inlet: highest(inletLift.points), exhaust: highest(exhaustLift.points) };

/** Every port opens at the back of the head, on the side opposite the plugs, and goes down to its valve. */
function portPath(kind: ValveKind, cylinder: number): Vector[] {
  const x = valvePosition(kind, cylinder);
  const port = portCenter(kind, cylinder);
  const inwards: Vector[] = [
    [port.x, port.y, HEAD_BACK],
    [(x + port.x) / 2, (port.y + headFace + 28) / 2, HEAD_BACK / 2],
    [x, headFace + 24, -8],
    [x, headFace - 8, 4],
    [(x + cylinderPosition(cylinder)) / 2, headFace - 42, 0],
  ];
  if (kind === 'inlet') return inwards;
  const lean = toRadians(OUTLET.lean);
  const [end] = exhaustArm(cylinder).slice(-1);
  const out: Vector = [end?.[0] ?? 0, OUTLET.y - 60 * Math.cos(lean), OUTLET.z - 60 * Math.sin(lean)];
  return [...inwards.reverse(), ...exhaustArm(cylinder).slice(1), out];
}

/** From the throttle plates to the head, by the pipe of this cylinder. */
function airPath(cylinder: number): Vector[] {
  const { y, z, to } = PLENUM;
  const pipe = intakePipe(cylinder);
  const [outlet] = pipe;
  return [[to + 90, y, z], [to + 20, y, z], ...(outlet ? [[outlet[0] + 24, y, z] as const] : []), ...pipe.slice(1)];
}

const air = CYLINDERS.map((cylinder): Flow => ({
  tone: 'air',
  path: airPath(cylinder),
  radius: 13,
  amountAt: ({ driveAngle }) => valveLift('inlet', cylinder, driveAngle) / HIGHEST.inlet,
}));

/** The mixture on its way in and the burnt gases on their way out, as long as their valve is open. */
const gases = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind): Flow => ({
  tone: kind === 'inlet' ? 'fresh' : 'spent',
  path: portPath(kind, cylinder),
  radius: 11,
  amountAt: ({ driveAngle }) => valveLift(kind, cylinder, driveAngle) / HIGHEST[kind],
})));

export const flows: readonly Flow[] = [...air, ...gases];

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
