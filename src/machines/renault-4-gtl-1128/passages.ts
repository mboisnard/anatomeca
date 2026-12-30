import { toRadians } from '../../core/angle.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { HEAD_FACE, STEM, VALVE_FACE, valvePosition, type ValveKind } from './layout.ts';
import { MANIFOLD_FACE, PLUG } from './stations.ts';

/**
 * Where the air and the gases pass, for the shapes and for what flows inside them. The ports are read on photo J of the
 * FIA form, which shows the joint face of the manifold: the sister engine of the Renault 5 GTL has the same distances.
 */

/** The middle of a port on the milled side of the head. The exhaust valves in the middle share one opening outside. */
const PORTS = {
  inlet: { outer: 99, inner: 70, up: 47 },
  exhaust: { outer: 142, inner: 20, up: 25 },
} as const;

export function portCenter(kind: ValveKind, cylinder: number): { x: number; y: number } {
  const valve = valvePosition(kind, cylinder);
  const { outer, inner, up } = PORTS[kind];
  const isOuter = Math.abs(valve) > (outer + inner) / 2;
  return { x: Math.sign(valve) * (isOuter ? outer : inner), y: HEAD_FACE + up };
}

/** From the seat of the valve to the side of the head: the middle of the passage. */
export function portWay(kind: ValveKind, cylinder: number): Vector[] {
  const x = valvePosition(kind, cylinder);
  const port = portCenter(kind, cylinder);
  function onStem(distance: number): Vector {
    return [x, VALVE_FACE[1] + STEM[1] * distance, VALVE_FACE[0] + STEM[0] * distance];
  }
  const [turnY, turnZ] = kind === 'inlet' ? [HEAD_FACE + 38, -32] : [HEAD_FACE + 27, -30];
  return [
    onStem(4),
    onStem(kind === 'inlet' ? 21 : 18),
    [x + (port.x - x) * 0.45, turnY, turnZ],
    [port.x, port.y, MANIFOLD_FACE],
  ];
}
/** Inside a port, before it takes the shape of its opening. */
export const PORT_RADIUS = { inlet: 13.5, exhaust: 11.5 };

/** The eight nuts of the manifold: along the engine, then up from the joint face of the head. */
export const MANIFOLD_NUTS = [
  [-167, 35],
  [-122.5, 49],
  [-51, 23],
  [-43, 61],
  [43, 61],
  [51, 23],
  [122.5, 48],
  [167, 33],
] as const;

/** The spark plugs point at the middle of the hollow, from the side of the camshaft. */
export const plugAxis: { position: Vector; angle: number } = {
  position: [0, HEAD_FACE + PLUG.up, PLUG.z],
  angle: -toRadians(facts.plugLean.value),
};

/** Where the carburettor stands on the manifold. Its seat and its two studs are read on photos I and J. */
export const CARBURETTOR = { x: 0, z: -153, face: HEAD_FACE + 84, top: HEAD_FACE + 189, studs: 27.5 } as const;

/** The can above it: its size, its sheet, and the opening where the air comes in, up from its bottom. */
export const AIR_FILTER = { radius: 112, height: 72, sheet: 1.5, spout: 34, mouth: 36 };

/** Inside the pipes of the manifold. */
export const MANIFOLD_RADIUS = { inlet: 16, exhaust: 15 };
const LEG = 84.3;
const RUNNER_UP = HEAD_FACE + 62;

/** One pipe for two cylinders, from the head towards the carburettor. */
export const INLET_LEGS: readonly (readonly Vector[])[] = [-1, 1].map((side): Vector[] => [
  [side * LEG, HEAD_FACE + 49, MANIFOLD_FACE - 14],
  [side * LEG, HEAD_FACE + 50, MANIFOLD_FACE - 40],
  [side * (LEG - 8), HEAD_FACE + 57, MANIFOLD_FACE - 68],
  [side * (LEG - 28), RUNNER_UP, CARBURETTOR.z],
]);
export const INLET_RUNNER: readonly Vector[] = [
  [-LEG + 28, RUNNER_UP, CARBURETTOR.z],
  [LEG - 28, RUNNER_UP, CARBURETTOR.z],
];

/** The flange of the exhaust pipe, and where the gases go from there. */
export const EXHAUST_OUTLET: { at: Vector; towards: Vector } = {
  at: [160, HEAD_FACE + 28, -142],
  towards: [0.87, 0, -0.49],
};
const LOG_Z = -108;
/** From each opening of the head, under the inlet pipes, to the outlet above the flywheel. */
export const EXHAUST_LOG: readonly (readonly Vector[])[] = [
  [
    [-142, HEAD_FACE + 25, MANIFOLD_FACE - 12],
    [-137, HEAD_FACE + 20, -92],
    [-104, HEAD_FACE + 9, LOG_Z],
    [0, HEAD_FACE + 7, LOG_Z],
    [104, HEAD_FACE + 11, LOG_Z],
    [138, HEAD_FACE + 24, -126],
    [146, HEAD_FACE + 28, -134],
  ],
  [
    [0, HEAD_FACE + 22, MANIFOLD_FACE - 14],
    [0, HEAD_FACE + 8, LOG_Z],
  ],
  [
    [142, HEAD_FACE + 25, MANIFOLD_FACE - 12],
    [142, HEAD_FACE + 27, -128],
  ],
];

/** The pipe that starts in front of a port of the head. */
function pipeAt(x: number, pipes: readonly (readonly Vector[])[]): readonly Vector[] {
  function gap([start]: readonly Vector[]): number {
    return Math.abs((start?.[0] ?? 0) - x);
  }
  const [nearest = []] = pipes.toSorted((one, other) => gap(one) - gap(other));
  return nearest;
}

export function inletWay(x: number): readonly Vector[] {
  return pipeAt(x, INLET_LEGS);
}

/** The two valves in the middle share one opening, whose pipe joins the long one halfway. */
export function exhaustWay(x: number): readonly Vector[] {
  const [long = []] = EXHAUST_LOG;
  const way = pipeAt(x, EXHAUST_LOG);
  const [end] = way.slice(-1);
  const joint = long.findIndex((point) => point[0] === end?.[0]);
  return joint < 0 ? way : [...way, ...long.slice(joint + 1)];
}
