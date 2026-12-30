import type { Vector } from '../../../core/vector.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { cylinderX, cylinderY, hull, sphere, union, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { CYLINDERS } from '../layout.ts';
import { EXHAUST_PIPE, exhaustPipe, port, tailPipe } from '../passages.ts';
import { MUFFLER } from '../stations.ts';
import { EXHAUST_STUDS } from './head.ts';

const SIDES = [-1, 1] as const;
const BORE = EXHAUST_PIPE.outer - EXHAUST_PIPE.wall;
const REAR = CYLINDERS.filter((cylinder) => portX(cylinder) < 0);
const FRONT = CYLINDERS.filter((cylinder) => portX(cylinder) > 0);

function portX(cylinder: number): number {
  return port('exhaust', cylinder)[0]?.[0] ?? 0;
}

/** The two nuts of a flange are on studs of the head. */
function pipeFlange(cylinder: number): Solid {
  const [[x, y, z] = [0, 0, 0]] = port('exhaust', cylinder);
  const [away, side] = [Math.sign(x), Math.sign(z)];
  const [from, to] = [Math.min(x + 0.1 * away, x + 7 * away), Math.max(x + 0.1 * away, x + 7 * away)];
  const studs = EXHAUST_STUDS.map(([up, out]) => ({ y: y + up, z: z + side * out }));
  const plate = hull(cylinderX(21, from, to, { y, z }), ...studs.map((at) => cylinderX(8, from, to, at)))
    .subtract(union(...studs.map((at) => cylinderX(4, from - 1, to + 1, at))));
  const nuts = studs.map((at) => hexNut(6.5).subtract(cylinderY(3.9, -2, 20))
    .rotate([0, 0, -90 * away]).translate([x + 7.5 * away, at.y, at.z]));
  return union(plate, ...nuts);
}

/** The path of a pipe, a little before its start: the cut opens it. */
function opened([first = [0, 0, 0], second = [0, 0, 0], ...rest]: readonly Vector[]): Vector[] {
  return [[first[0] - Math.sign(second[0] - first[0]) * 2, first[1], first[2]], second, ...rest];
}

/** One silencer for the four cylinders, across the back of the car. What it holds inside is not documented. */
export function muffler(): Solid {
  const bend = { steps: 24, sides: 20 };
  const pipes = REAR.map((cylinder) => tube(exhaustPipe(cylinder), { radius: EXHAUST_PIPE.outer, ...bend }));
  const bores = REAR.map((cylinder) => tube(opened(exhaustPipe(cylinder)), { radius: BORE, ...bend }));
  const tails = SIDES.map((side) => tube(tailPipe(side), { radius: 15, steps: 6, sides: 20 }));
  const tailBores = SIDES.map((side) => {
    const [front = [0, 0, 0], middle = [0, 0, 0], end = [0, 0, 0]] = tailPipe(side);
    const through: Vector[] = [[front[0] + 4, front[1], front[2]], middle, [end[0] - 2, end[1], end[2]]];
    return tube(through, { radius: 13, steps: 6, sides: 20 });
  });
  const entries = FRONT.map((cylinder) => (
    tube(exhaustPipe(cylinder), { radius: EXHAUST_PIPE.outer, steps: 48, sides: 20 })));
  return union(...pipes, ...REAR.map(pipeFlange), drum(0), ...tails)
    .subtract(union(drum(1.8), ...bores, ...tailBores, ...entries));
}

/** Round, with domed ends. */
function drum(wall: number): Solid {
  const { x, y, radius, halfLength } = MUFFLER;
  return hull(...SIDES.map((side) => (
    sphere(radius - wall).scale([1, 1, 0.45]).translate([x, y, side * (halfLength - radius * 0.45)]))));
}

/** The pipes of the two cylinders near the flywheel, each in a shell where the air for the cabin warms up. */
export function heatExchangers(): Solid {
  return union(...FRONT.map((cylinder) => {
    const path = exhaustPipe(cylinder);
    const pipe = tube(path, { radius: EXHAUST_PIPE.outer - 0.2, steps: 48, sides: 20 })
      .subtract(tube(opened(path), { radius: BORE, steps: 48, sides: 20 }));
    return union(pipe, pipeFlange(cylinder), shellAround(path)).subtract(
      tube([path.at(-2) ?? [0, 0, 0], path.at(-1) ?? [0, 0, 0]], { radius: BORE, steps: 2, sides: 20 }),
    );
  }));
}

/** Welded to the pipe at both ends, with a round opening at the front, towards the cabin. */
function shellAround(path: readonly Vector[]): Solid {
  const [from = [0, 0, 0], over = [0, 0, 0], ...rest] = path.slice(3, 7);
  const side = Math.sign(from[2]);
  const along = [from, over, ...rest];
  const outlet: Vector[] = [[over[0] - 6, over[1] - 4, over[2]], [over[0] + 46, over[1] - 4, over[2] - 12 * side]];
  const hollow = union(
    tube(shortened(along), { radius: 40.6, steps: 20, sides: 28 }),
    tube(outlet, { radius: 26, steps: 2, sides: 24 }),
  );
  const collar: Vector[] = [[over[0] - 6, over[1] - 4, over[2]], [over[0] + 44, over[1] - 4, over[2] - 11.5 * side]];
  return union(
    tube(along, { radius: 42, steps: 20, sides: 28 }),
    tube(collar, { radius: 27.4, steps: 2, sides: 24 }),
  ).subtract(hollow).subtract(tube(path, { radius: EXHAUST_PIPE.outer - 0.3, steps: 48, sides: 20 }));
}

/** Its two ends moved inwards, which leaves a wall there. */
function shortened(path: readonly Vector[]): Vector[] {
  const [first = [0, 0, 0], second = [0, 0, 0]] = path;
  const [last = [0, 0, 0], before = [0, 0, 0]] = path.toReversed();
  return [towards(first, second), ...path.slice(1, -1), towards(last, before)];
}

function towards(from: Vector, to: Vector): Vector {
  const by = 2.5 / Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
  return [from[0] + (to[0] - from[0]) * by, from[1] + (to[1] - from[1]) * by, from[2] + (to[2] - from[2]) * by];
}
