import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { cylinderPosition, CYLINDERS, headFace } from './layout.ts';
import type { ValveKind } from './motion.ts';

/**
 * Where the air and the gases pass, for the shapes and for what flows inside them. Read on photos C to F, I and J of
 * the FIA form.
 */

/**
 * The milled face at the back of the head, that both manifolds are bolted to. Measured on photo F, as all the depths of
 * the head: the shape of the bolt holes gives the angle of the camera, and the bore spacing gives the scale.
 */
export const HEAD_BACK = -70;

/** The middle of a port on that face. The ports of the exhaust are lower, so that one manifold fits under the other. */
export function portCenter(kind: ValveKind, cylinder: number): { x: number; y: number } {
  const [rise, offset] = kind === 'inlet'
    ? [facts.inletPortRise.value, facts.inletPortOffset.value]
    : [facts.exhaustPortRise.value, -facts.exhaustPortOffset.value];
  // The same mirrored order as the valves
  const side = cylinder <= CYLINDERS.length / 2 ? 1 : -1;
  return { x: cylinderPosition(cylinder) + side * offset, y: headFace + rise };
}

/** The chamber that feeds the four pipes lies along the engine, above and behind the camshaft cover. */
export const PLENUM = { y: 442, z: HEAD_BACK - 25, radius: 38, from: -160, to: 48 };
/** Where the pipe of each cylinder leaves the chamber: they all lean towards the flywheel on their way down. */
const OUTLETS = new Map([[1, -140], [2, -86], [3, -30], [4, 24]]);
/** The pipe leaves the chamber backwards, goes down and comes back to the head. */
const BEND = [
  { y: 446, z: HEAD_BACK - 31, along: 0 },
  { y: 418, z: HEAD_BACK - 65, along: 0.06 },
  { y: 366, z: HEAD_BACK - 83, along: 0.3 },
  { y: 312, z: HEAD_BACK - 79, along: 0.66 },
  { y: headFace + facts.inletPortRise.value + 14, z: HEAD_BACK - 53, along: 0.94 },
  { y: headFace + facts.inletPortRise.value, z: HEAD_BACK - 6, along: 1 },
] as const;

/** From the chamber to the head. */
export function intakePipe(cylinder: number): Vector[] {
  const from = OUTLETS.get(cylinder);
  if (from === undefined) throw new RangeError(`No cylinder ${cylinder}`);
  const to = portCenter('inlet', cylinder).x;
  return BEND.map(({ y, z, along }): Vector => [from + (to - from) * along, y, z]);
}

/**
 * Where the exhaust manifold ends: the middle of its outlet, and how far this face leans from facing down to facing
 * back, in degrees. Measured on photos J of pages 12 and 27 together, as the arms.
 */
export const OUTLET = { y: headFace + facts.exhaustPortRise.value - 37, z: HEAD_BACK - 144, lean: 34, bore: 27 };
/** From a port to the outlet: how far from the middle of the engine, above the port, and behind the head. */
const ARMS = {
  outer: [[152, -4, -11], [150, -10, -22], [143, -13, -36], [127, -12, -56], [100, -6, -86], [64, -7, -114]],
  inner: [[63, -8, -16], [54, -10, -41], [40, -8, -69], [30, -8, -98]],
} as const;

/** The way of the burnt gases from the head to the chamber above the outlet. */
export function exhaustArm(cylinder: number): Vector[] {
  const { x, y } = portCenter('exhaust', cylinder);
  const arm = cylinder === CYLINDERS[0] || cylinder === CYLINDERS.at(-1) ? ARMS.outer : ARMS.inner;
  const side = Math.sign(x);
  return [
    [x, y, HEAD_BACK],
    ...arm.map(([across, up, back]): Vector => [side * across, y + up, HEAD_BACK + back]),
    [side * OUTLET.bore, OUTLET.y + 22, OUTLET.z + 15],
  ];
}
