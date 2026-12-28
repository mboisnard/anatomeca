import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { bankOf, cylinderPosition, headFace, inBank, sideOf, type ValveKind } from './layout.ts';

/**
 * Where the air and the gases pass, for the shapes and for what flows inside them. Measured on the section of the head,
 * p. B23 of the workshop manual, and on the photos of the FIA form.
 */
interface PortFace {
  /** The middle of a port, on an upright bank: from the crankshaft, then towards the exhaust. */
  up: number;
  out: number;
  /** From there, square to the face that a manifold is bolted to. */
  outwards: readonly [up: number, out: number];
  /** A port joins two round holes, this far from its middle along the engine. */
  along: number;
  radius: number;
}

/** On a bank that leans by 45°, the intake comes from above. */
const SLOPE = Math.SQRT1_2;
const PORT_FACES: Readonly<Record<ValveKind, PortFace>> = {
  inlet: {
    up: headFace + 57,
    out: -84,
    outwards: [SLOPE, -SLOPE],
    along: facts.inletPortSpacing.value / 2,
    radius: facts.inletPortRadius.value,
  },
  exhaust: {
    up: headFace + 37,
    out: 71,
    outwards: [0, 1],
    along: facts.exhaustPortWidth.value / 2 - facts.exhaustPortRadius.value,
    radius: facts.exhaustPortRadius.value,
  },
};

export function portFace(kind: ValveKind): PortFace {
  return PORT_FACES[kind];
}

/** The middle of the port of a cylinder on this face, or this far from it, in the engine. */
export function portCenter(kind: ValveKind, cylinder: number, distance = 0): Vector {
  const { up, out, outwards: [rise, away] } = PORT_FACES[kind];
  return inBank(bankOf(cylinder), [cylinderPosition(cylinder), up + distance * rise, out + distance * away]);
}

/** The chamber above the engine that feeds the eight pipes. Its lid is under the ribs. */
export const PLENUM = { bottom: 394, top: 464, half: { along: 157, across: 95 } };
/** On its side, where the air comes in. */
export const THROTTLE = { x: 0, y: 416, plate: -150, end: -217, radius: facts.throttleDiameter.value / 2 };
/** The pipes leave the chamber in pairs, this far from the middle of the engine. */
const [INNER, OUTER] = [74, 127];
/** On their way down, they lean towards the bank that they feed. */
const PIPE = [
  { y: 392, across: 56, along: 0 },
  { y: 366, across: 64, along: 0.06 },
  { y: 334, across: 88, along: 0.35 },
  { y: 300, across: 114, along: 0.75 },
  { y: 272, across: 127, along: 0.97 },
] as const;

/** From the chamber down to the head. */
export function intakePipe(cylinder: number): Vector[] {
  const [x, y, z] = portCenter('inlet', cylinder);
  const from = Math.sign(x) * (Math.abs(x) > 100 ? OUTER : INNER);
  return [
    ...PIPE.map(({ y: height, across, along }): Vector => (
      [from + (x - from) * along, height, sideOf(bankOf(cylinder)) * across])),
    [x, y, z],
  ];
}

/**
 * Read on photos C and D of the FIA form. On the left, the four tubes go down, then turn towards the belts. On the
 * right, they pass in front of the engine to go round what is under it, and turn back towards the flywheel.
 */
const EXHAUST_BENDS: ReadonlyMap<number, readonly Vector[]> = new Map([
  [5, [[158, 84, 262], [168, 10, 262], [166, -100, 252], [140, -180, 226], [70, -214, 206], [-60, -216, 205]]],
  [6, [[72, 76, 258], [118, 10, 264], [128, -80, 266], [104, -160, 258], [40, -206, 250], [-60, -216, 249]]],
  [7, [[-18, 70, 258], [46, 14, 262], [84, -50, 262], [76, -120, 240], [20, -164, 214], [-60, -173, 205]]],
  [8, [[-112, 62, 258], [-50, 6, 264], [18, -34, 268], [36, -96, 268], [-6, -156, 256], [-60, -173, 249]]],
  [4, [[84, 82, -258], [16, 38, -272], [-74, 0, -278], [-132, -40, -278], [-142, -100, -278], [-100, -156, -278]]],
  [3, [[-8, 86, -258], [-82, 50, -272], [-160, 10, -278], [-186, -44, -278], [-184, -130, -278], [-110, -200, -278]]],
  [2, [[-98, 92, -258], [-168, 64, -272], [-214, 20, -278], [-230, -50, -282], [-220, -114, -304], [-110, -156, -322]]],
  [1, [
    [-190, 112, -256],
    [-240, 86, -272],
    [-268, 32, -280],
    [-276, -54, -286],
    [-256, -154, -308],
    [-110, -200, -322],
  ]],
]);
/** Where the four tubes of a bank end in one: the point where they meet, and the outlet. */
export const COLLECTORS = {
  left: { from: [-60, -194, 227], meet: [-150, -194, 227], outlet: [-215, -194, 227] },
  right: { from: [-110, -178, -300], meet: [60, -178, -300], outlet: [170, -178, -300] },
} as const satisfies Record<string, Record<string, Vector>>;

/** From the head to the end of the tube of a cylinder. */
export function exhaustTube(cylinder: number): Vector[] {
  return [portCenter('exhaust', cylinder), portCenter('exhaust', cylinder, 22), ...EXHAUST_BENDS.get(cylinder) ?? []];
}
