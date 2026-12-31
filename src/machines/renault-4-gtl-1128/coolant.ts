import { flowOf } from '../../core/liquids.ts';
import type { Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { cylinderPosition, CYLINDERS, HEAD_FACE } from './layout.ts';
import type { PartId } from './parts.ts';
import { COOLANT, CORNER_PORT, HEAD_END, JACKET, PUMP, RISERS, WINDOWS } from './stations.ts';
import { waterPump } from './water-pump-drive.ts';

/** The way of the coolant, stage by stage. */
const coolantThrough = flowOf('coolant');

const [PUMP_Z, PUMP_Y] = waterPump;

function up(height: number): number {
  return HEAD_FACE + height;
}

/** Along a pipe of the pump, outwards from its inner end. */
function alongPipe({ x, y, z, lean }: { x: number; y: number; z: number; lean: number }, distance: number): Vector {
  return [x, y - distance * Math.sin(lean), z + distance * Math.cos(lean)];
}

/** Between the blades, which throw it outwards: drawn in the pump, so that it turns with them. */
const thrown = [0, 1, 2, 3, 4].map((gap) => {
  const angle = (gap * 2 * Math.PI) / 5;
  const path = [18, 26, 34].map((radius): Vector => [PUMP.wheel, radius * Math.cos(angle), radius * Math.sin(angle)]);
  return { ...coolantThrough(path, 3), carrier: 'water-pump-impeller' as const };
});

const [low, high] = WINDOWS.fromPump.up;
const delivery = up((low + high) / 2);
const corner = (CORNER_PORT.from + CORNER_PORT.to) / 2;

/** Cold, from the radiator, and out of the wheel to the corner of the block. */
export const throughPump: readonly Flow<PartId>[] = [
  coolantThrough([alongPipe(PUMP.inlet, 100), alongPipe(PUMP.inlet, 24)], 9),
  ...thrown,
  coolantThrough([
    [PUMP.wheel, PUMP_Y - 37, PUMP_Z],
    [PUMP.wheel, delivery, 6],
    [PUMP.wheel, delivery, corner],
    [HEAD_END - 15, delivery, corner],
    [HEAD_END - 20, up(0), corner],
    [CORNER_PORT.x - 2, up(-14), corner],
    [CORNER_PORT.x - 6, up(-16), corner + 14],
  ], 5),
];

/** In the hollow around a liner, by the angle from one of its sides. */
function inJacket(cylinder: number, side: number, degrees: number, y: number): Vector {
  const radius = (JACKET.radius + facts.linerDiameter.value / 2) / 2;
  const angle = (degrees * Math.PI) / 180;
  return [cylinderPosition(cylinder) - radius * Math.sin(angle), y, side * radius * Math.cos(angle)];
}

/** Against the four liners, on both sides of them, from the flywheel to the chain. */
export const aroundLiners: readonly Flow<PartId>[] = [-1, 1].flatMap((side) => [184, 168, 152, 136, 121].map((y) => (
  coolantThrough(
    CYLINDERS.flatMap((cylinder) => (
      [-82, -65, -50, -35, -20, 0, 20, 35, 50, 65, 82].map((degrees) => inJacket(cylinder, side, degrees, y)))),
    2.2,
  ))));

/** Up between two liners, into the head, then along it to the pump and the radiator. */
export const throughHead: readonly Flow<PartId>[] = [
  ...RISERS.flatMap(({ x, right, left }) => [
    coolantThrough([[x, up(-24), right], [x, up(1), right], [x, up(COOLANT.up), COOLANT.z]], 3),
    coolantThrough([[x, up(-24), left], [x, up(COOLANT.cross), left], [x, up(COOLANT.cross), right - 1]], 3),
  ]),
  coolantThrough([
    [-HEAD_END + 14, up(COOLANT.up), COOLANT.z],
    [HEAD_END - 9, up(COOLANT.up), COOLANT.z],
    [HEAD_END - 9, up(COOLANT.up), PUMP.outlet.z + 20],
    [PUMP.wheel + 3, up(COOLANT.up + 1), PUMP.outlet.z + 16],
    [PUMP.wheel + 5, up(COOLANT.up + 10), PUMP.outlet.z + 10],
    [PUMP.wheel + 5, up(COOLANT.up + 21), PUMP.outlet.z],
    alongPipe(PUMP.outlet, 26),
    alongPipe(PUMP.outlet, 100),
  ], 6),
];

export const wholeCircuit = [...throughPump, ...aroundLiners, ...throughHead];
