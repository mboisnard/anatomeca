import { socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  pressed,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { oilPump, oilPumpPlane } from '../chain-drive.ts';
import { BLOCK, FOOT, PUMP_ROOM } from './block.ts';
import { FLANGE, NOSE } from './bottom-end.ts';
import { CASE, CASE_WALL, lowerRoom } from './chain-case.ts';

/** What closes the crankcase: the two covers at its ends and the two halves of the sump, after p. 11 of the course. */
const GAP = 0.05;
const RIM = 9;
const TOP = BLOCK.foot - GAP;
/** Where the two halves of the sump meet, and the lowest point of the engine. */
export const SUMP = { joint: -142, bottom: -196, from: -222 + GAP, to: CASE.rear - GAP };
const WIDE = PUMP_ROOM.outer + RIM - 1;

/** The upper half follows the foot of the block, and the room of the oil pump beside it. */
function plan(y0: number, y1: number, inset: number): Solid {
  const { from, to } = SUMP;
  const half = FOOT.half - inset;
  return union(
    hull(...[from + inset + 6, to - inset - 6].flatMap((x) => [-half + 6, half - 6].map((z) => (
      cylinderY(6, y0, y1, { x, z }))))),
    hull(...[from + inset + 6, PUMP_ROOM.to + 9 - inset - 6].flatMap((x) => [0, WIDE - inset - 6].map((z) => (
      cylinderY(6, y0, y1, { x, z }))))),
  );
}

/** Its floor rises towards the gearbox: only its front half holds the oil. */
export function upperSump(): Solid {
  const { joint, from, to } = SUMP;
  const wedge = hull(
    boxBetween([46, joint - 30, -260], [47, joint, 260]),
    boxBetween([to - 1, joint - 30, -260], [to + 1, TOP - 36, 260]),
  );
  const innerWedge = hull(
    boxBetween([40, joint - 30, -260], [41, joint + 6, 260]),
    boxBetween([to, joint - 30, -260], [to + 1, TOP - 29, 260]),
  );
  const inside = union(plan(TOP - 11, TOP + 1, RIM), plan(joint + 7, TOP - 10, 11)).subtract(innerWedge);
  const opening = hull(...[from + 22, 30].flatMap((x) => [-118, 118].map((z) => (
    cylinderY(10, joint - 1, joint + 9, { x, z })))));
  const ribs = [70, 110, 150, 190].map((x) => (
    boxBetween([x - 2, joint + 4, -120], [x + 2, TOP - 20, 120]).intersect(wedge.translate([0, 9, 0]))));
  return union(plan(joint, TOP, 6), plan(TOP - 10, TOP, 0), plan(joint, joint + 8, 2))
    .subtract(union(wedge, inside, opening))
    .add(union(...ribs).subtract(wedge));
}

function pan(inset: number): Solid {
  const { from, joint, bottom } = SUMP;
  const radius = 16;
  const corners = [from + 22 + inset, 28 - inset].flatMap((x) => [-116 + inset, 116 - inset].flatMap((z) => [
    [x, joint - 4, z],
    [x * 0.9 - 6, bottom + radius + inset, z * 0.86],
  ] satisfies Point[]));
  return pressed(corners, radius);
}

/** A sheet of aluminium, pressed into a basin, with its drain plug. */
export function lowerSump(): Solid {
  const { from, joint, bottom } = SUMP;
  const flange = hull(...[from + 14, 38].flatMap((x) => [-126, 126].map((z) => (
    cylinderY(10, joint - 4, joint - GAP, { x, z })))));
  const screws = [from + 14, -140, -74, -14, 38].flatMap((x) => [-128, 128].map((z) => (
    socketScrew(4.5).rotate([180, 0, 0]).translate([x, joint - 4, z]))));
  const plug = finish('steel', cylinderY(11, bottom - 6, bottom + 3, { x: -60, z: 40 }));
  return union(pan(0), flange)
    .subtract(union(pan(2.6), boxBetween([-400, joint - GAP, -300], [400, 0, 300])))
    .add(union(...screws, plug));
}

/** At the front, around the nose of the crankshaft and the chain of the oil pump. */
export function frontCover(): Solid {
  const [from, to] = [SUMP.from, BLOCK.front - GAP];
  const [, pumpY, pumpZ] = oilPump;
  function outline(grown: number, x0: number, x1: number): Solid {
    return union(
      hull(cylinderX(46 + grown, x0, x1), cylinderX(45 + grown, x0, x1, { y: pumpY, z: pumpZ })),
      hull(cylinderX(46 + grown, x0, x1), boxBetween([x0, -90, -96 - grown], [x1, -60, 190 + grown])),
    );
  }
  const foot = boxBetween([-400, -300, -300], [400, BLOCK.foot, 300]);
  const ribs = [-1, 1].map((side) => boxBetween([from - 4, -76, side * 58 - 2], [from + 1, 18, side * 58 + 2]));
  const screws = [[52, 0], [38, 44], [8, 104], [-20, 192], [-60, 200], [24, -48], [-24, -76], [-64, -100]];
  const heads = screws.map(([y = 0, z = 0]) => (
    socketScrew(4.5).rotate([0, 0, 90]).translate([from, y, z])));
  const ears = screws.map(([y = 0, z = 0]) => cylinderX(8, from, to, { y, z }));
  return union(outline(7, from, to), ...ribs, ...ears, cylinderX(40, from - 3, from + 1))
    .subtract(union(
      outline(0, from + 5, to + 1),
      cylinderX(NOSE.radius + 0.4, -300, 0),
      foot,
    ))
    .add(union(...heads));
}

/** At the rear, it closes the lower half of the chains, and holds the seal of the crankshaft. */
export function timingCover(): Solid {
  const [from, to] = [CASE.rear + GAP, CASE.rear + 8];
  const { joint } = SUMP;
  const sump = hull(...[-1, 1].flatMap((side) => [
    cylinderX(6, from, to, { y: BLOCK.foot, z: side * (FOOT.half - 6) }),
    cylinderX(6, from, to, { y: joint + 26, z: side * (FOOT.half - 6) }),
  ]));
  // The bell of the gearbox is bolted to this round edge
  const [outer, inner] = [152, 140];
  const bell = cylinderX(outer, from, to + 14).subtract(cylinderX(inner, from - 1, to + 20));
  const lugs = [20, 55, 90, 125, 160, 200, 235, 270, 305, 340].map((degrees) => (
    cylinderX(11, from, to + 14, { y: outer }).subtract(cylinderX(5.5, 0, 300, { y: outer }))
      .rotate([degrees, 0, 0])));
  return union(lowerRoom(from, to, CASE_WALL), cylinderX(outer, from, to), sump, bell, ...lugs)
    .subtract(cylinderX(FLANGE.radius + 0.5, 0, 300))
    .add(
      finish('rubber', cylinderX(FLANGE.radius + 7, to - 0.1, to + 2).subtract(cylinderX(FLANGE.radius + 0.3, 0, 300))),
    );
}

/** Seen from the front, the plane where its chain runs. */
export const PUMP_CHAIN_PLANE = oilPumpPlane;
