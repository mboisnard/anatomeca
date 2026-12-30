import type { Vector } from '../../core/vector.ts';
import { bankOf, inBank, localEnd } from './layout.ts';
import { CARBURETTOR, INTAKE, MUFFLER } from './stations.ts';

/**
 * Where the air and the gases pass, for the shapes and for what flows inside them. The form of the 1302 S gives the
 * size of the ports and of the pipes, and its photos show their course.
 */
export const PORT_RADIUS = { inlet: 15, exhaust: 16 };
export const EXHAUST_PIPE = { outer: 19, wall: 2.4 };

/** Seen from a head, from the face of a port to the back of its valve. The cylinder is at this end of it. */
export const PORTS = {
  inlet: (end: number): Vector[] => [
    [18 * end, 34, 278],
    [18 * end, 26, 278],
    [21 * end, 13, 272],
    [29 * end, 2, 256],
    [34 * end, -1.6, 238],
    [34 * end, -0.6, 229],
  ],
  exhaust: (end: number): Vector[] => [
    [130.5 * end, -14, 264],
    [116 * end, -14, 264],
    [97 * end, -11, 259],
    [81 * end, -5, 247],
    [75 * end, -1.8, 236],
    [75 * end, -0.6, 229],
  ],
};

export function port(kind: 'inlet' | 'exhaust', cylinder: number): Vector[] {
  return PORTS[kind](localEnd(cylinder)).map((point) => inBank(bankOf(cylinder), point));
}

/** The cast end of the intake pipe: one bend that splits in two, down to the head. */
export function intakeStub(cylinder: number): Vector[] {
  const [mouth = [0, 0, 0]] = port('inlet', cylinder);
  const side = Math.sign(mouth[2]);
  const [x, y, z] = mouth;
  return [
    [INTAKE.x, INTAKE.y, INTAKE.ends * side],
    [INTAKE.x, INTAKE.y, 226 * side],
    [INTAKE.x + 2, INTAKE.y - 11, 261 * side],
    [INTAKE.x + 0.3 * (x - INTAKE.x), 118, 281 * side],
    [INTAKE.x + 0.8 * (x - INTAKE.x), 78, 281 * side],
    [x, 50, z],
    [x, y, z],
  ];
}

/** From the carburettor to the end of the steel pipe. */
export function intakePipe(side: number): Vector[] {
  return [
    [CARBURETTOR.x, CARBURETTOR.foot, CARBURETTOR.z],
    [CARBURETTOR.x, INTAKE.y + 34, CARBURETTOR.z],
    [CARBURETTOR.x, INTAKE.y + 8, CARBURETTOR.z + 10 * side],
    [INTAKE.x, INTAKE.y, CARBURETTOR.z + 34 * side],
    [INTAKE.x, INTAKE.y, 120 * side],
    [INTAKE.x, INTAKE.y, INTAKE.ends * side],
  ];
}

/** The cylinders near the pulley go straight to the muffler, the two others pass through the heat exchangers. */
export function exhaustPipe(cylinder: number): Vector[] {
  const [face = [0, 0, 0]] = port('exhaust', cylinder);
  const [x, y, z] = face;
  const side = Math.sign(z);
  if (x < 0) {
    return [
      [x, y, z],
      [x - 14, y, z],
      [-206, y - 14, 246 * side],
      [-246, y - 40, 196 * side],
      [MUFFLER.x, MUFFLER.y + 44, 150 * side],
    ];
  }
  return [
    [x, y, z],
    [x + 14, y, z],
    [x + 36, y - 16, 261 * side],
    [x + 42, y - 62, 246 * side],
    [x + 6, -140, 214 * side],
    [40, -161, 197 * side],
    [-60, -161, 194 * side],
    [-150, -157, 190 * side],
    [MUFFLER.x + 44, MUFFLER.y, 172 * side],
  ];
}

/** From the front of a tail pipe, inside the muffler, to its end. */
export function tailPipe(side: number): Vector[] {
  return [
    [MUFFLER.x - 40, MUFFLER.y - 8, 100 * side],
    [MUFFLER.x - 90, MUFFLER.y - 10, 100 * side],
    [MUFFLER.x - 175, MUFFLER.y - 14, 100 * side],
  ];
}
