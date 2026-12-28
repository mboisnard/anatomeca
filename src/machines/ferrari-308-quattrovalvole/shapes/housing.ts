import { hexNut } from '../../../modelling/fasteners.ts';
import { boxBetween, cylinderY, hull, pressed, union, type Point, type Solid } from '../../../modelling/solid.ts';
import { BLOCK_FOOT } from './block.ts';
import { CASE_HALF } from './timing.ts';

/**
 * The casting under the engine. Its larger half holds the gears, beside the oil sump. Its outline is measured on both
 * sections of the workshop manual, p. B1 and B2.
 */
const TOP = BLOCK_FOOT - 0.1;
const FOOT_TOP = BLOCK_FOOT + 17.2;
const BOTTOM = -282;
const WALL = 7;
/** The timing case stands on the whole width of its own walls. */
const RIM = 10.5;
/** Along the engine, and across it. */
const BODY = { from: -183, to: 219, right: -250, left: 155 };
/** Between the gears and the oil. */
const PARTITION = -20;

function box([x0, y0, z0]: Point, [x1, y1, z1]: Point, radius: number): Solid {
  const [xs, ys, zs] = [[x0 + radius, x1 - radius], [y0 + radius, y1 - radius], [z0 + radius, z1 - radius]];
  return pressed(xs.flatMap((x) => ys.flatMap((y) => zs.map((z): Point => [x, y, z]))), radius);
}

/** Its front comes forward under the timing case, that rests on it, to hold what falls from the gears. */
function front(inset: number): Solid {
  const [z0, z1] = [-CASE_HALF - 3 + inset, CASE_HALF + 3 - inset];
  return hull(
    boxBetween([-264 + inset, -112 + inset, z0], [-200, TOP + 1, z1]),
    boxBetween([-200, -205 + inset, z0], [-170, TOP + 1, z1]),
  );
}

/** The wind cools the oil on them: under the housing, and around its lower half. */
function fins(): Solid[] {
  const { from, to, right, left } = BODY;
  const under = Array.from({ length: 21 }, (_, i) => from + 20 + i * 18).map((x) => (
    boxBetween([x - 2, BOTTOM - 7, right + 16], [x + 2, BOTTOM + 2, left - 16])));
  const around = [0, 1, 2, 3, 4, 5].map((i) => BOTTOM + 26 + i * 16).flatMap((y) => [
    boxBetween([from + 20, y - 2, left - 2], [to - 20, y + 2, left + 6]),
    boxBetween([from - 6, y - 2, right + 24], [from + 2, y + 2, left - 24]),
    boxBetween([to - 2, y - 2, right + 24], [to + 6, y + 2, left - 24]),
  ]);
  return [...under, ...around];
}

/** The lid under the gears, and its bolts. */
function lid(): Solid {
  const { from, to, right, left } = BODY;
  const corners = [from + 4, to - 4].flatMap((x) => [right + 4, left - 4].map((z) => (
    cylinderY(10, BOTTOM + 3, BOTTOM + 13, { x, z }))));
  const bolts = [from + 40, from + 120, to - 120, to - 40].map((x) => (
    hexNut(6).rotate([180, 0, 0]).translate([x, BOTTOM + 3, right + 1])));
  return union(hull(...corners), ...bolts);
}

export function lowerHousing(): Solid {
  const { from, to, right, left } = BODY;
  const outside = union(
    // The gears need less height on their outer side: the shoulder is round
    hull(
      box([from, BOTTOM, right], [to, TOP - 40, left], 14),
      box([from, BOTTOM + 60, right + 26], [to, TOP - 3, left], 14),
    ),
    boxBetween([-BODY.to, TOP - 14, -132], [BODY.to, TOP, 132]),
    front(0),
    // Its outer wall is stiffened between the bolts
    ...[from + 80, from + 160, to - 160, to - 80].map((x) => (
      boxBetween([x - 3, BOTTOM + 8, right - 5], [x + 3, TOP - 60, right + 4]))),
  );
  const sump = union(
    box([from + WALL, BOTTOM + WALL, PARTITION + WALL], [to - WALL, TOP - 14, left - WALL], 8),
    // Open towards the crankshaft. The edge of the block rests all around it
    boxBetween([-206, TOP - 30, -13], [206, TOP + 1, 90]),
    front(RIM),
  );
  const gears = hull(
    box([from + WALL, BOTTOM + WALL, right + WALL], [to - WALL, TOP - 40 - WALL, PARTITION], 8),
    box([from + WALL, BOTTOM + 60, right + 26 + WALL], [to - WALL, TOP - 3 - WALL, PARTITION], 8),
  );
  // On the edge of the block, that they hold down
  const nuts = [-200, -141, -47, 47, 141, 200].flatMap((x) => [-121, 121].map((z) => (
    hexNut(7).translate([x, FOOT_TOP, z]))));
  const drain = hexNut(13).rotate([180, 0, 0]).translate([20, BOTTOM - 7, 70]);
  return union(outside, lid(), ...fins(), cylinderY(17, BOTTOM - 7, BOTTOM + 3, { x: 20, z: 70 }))
    .subtract(union(sump, gears))
    .subtract(boxBetween([-400, TOP, -300], [400, 100, 300]))
    .add(union(...nuts, drain));
}
