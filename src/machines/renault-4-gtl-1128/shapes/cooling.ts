import { toDegrees } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  drilled,
  hull,
  turnedX,
  union,
  type ProfilePoint,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { groovedRim, vBeltLink } from '../../../modelling/v-belt.ts';
import { HEAD_FACE } from '../layout.ts';
import { BELT_PLANE, HEAD_END, PUMP, PUMP_SCREW_DEPTH, PUMP_SCREWS, WINDOWS } from '../stations.ts';
import { BELT_WIDTH, beltRadius, beltTensioner, waterPump } from '../water-pump-drive.ts';
import { around } from './crank-gear.ts';
import { CAM_SNOUT } from './valve-gear.ts';

/**
 * Bare aluminium, bolted to the end of the head. Its outline and its passages are read on the photo of this pump
 * lying open, whose scale is given by the screws of the head.
 */
const [PUMP_Z, PUMP_Y] = waterPump;
/** The plate that closes it against the head, then the inside of the body and its front wall. */
const PLATE = { from: HEAD_END, to: HEAD_END + 3 };
const BODY = { to: 207, wall: 4 };
const CHAMBER = 40;
const PIVOT = { radius: 8, nose: 24, end: 250 };
/** The hub that carries the pulley, with its three screws. */
const HUB = { radius: 21, from: 253, to: 258 };

const SCREWS = PUMP_SCREWS.map(([z, height]): SidePoint => [z, HEAD_FACE + height]);
/** Where the slotted arm of the roller is held, at the lower left. */
const LUG: SidePoint = [-86, HEAD_FACE + 20];

function outline(margin: number, from: number, to: number): Solid {
  return union(
    hull(
      ...SCREWS.slice(0, 5).map(([z, y]) => cylinderX(9 + margin, from, to, { y, z })),
      cylinderX(9 + margin, from, to, { y: HEAD_FACE + 50, z: 28 }),
    ),
    cylinderX(CHAMBER + 7 + margin, from, to, { y: PUMP_Y, z: PUMP_Z }),
    hull(
      cylinderX(9 + margin, from, to, { y: HEAD_FACE + 30, z: 66 }),
      cylinderX(20 + margin, from, to, { y: PUMP_Y - 10, z: PUMP_Z + 10 }),
      cylinderX(9 + margin, from, to, { y: HEAD_FACE + 10, z: 28 }),
    ),
  );
}

/** Between the plate and the front wall. */
const INSIDE = [PLATE.to - 0.1, BODY.to - BODY.wall] as const;
/** The two ends of a window, up from the crankshaft. */
function heights({ up: [bottom, top] }: { up: readonly [number, number] }): readonly [number, number] {
  return [HEAD_FACE + bottom, HEAD_FACE + top];
}

/** Pushed out of the wheel, the coolant leaves by the bottom towards the block. */
function delivery(): Solid {
  const [from, to] = INSIDE;
  const [bottom, top] = heights(WINDOWS.fromPump);
  return union(
    boxBetween([from, bottom, -64], [to, top, 12]),
    hull(
      boxBetween([from, bottom + 1, 6], [to, top, 12]),
      cylinderX(10, from, to, { y: PUMP_Y - CHAMBER + 11, z: PUMP_Z + 4 }),
    ),
  );
}

/** What comes out of the head goes to the radiator by the large pipe. */
function wayOut(): Solid {
  const [from, to] = INSIDE;
  const { z: [left] } = WINDOWS.toPump;
  const [bottom, top] = heights(WINDOWS.toPump);
  return union(
    boxBetween([from, bottom, left], [to, top, -10]),
    hull(
      boxBetween([from, bottom, left], [to, top, -22]),
      cylinderX(9, from, to, { y: HEAD_FACE + 58, z: -40 }),
    ),
  );
}

function pipe({ x, y, z, lean }: typeof PUMP.inlet, radius: number, length: number): Solid {
  return cylinderZ(radius, 0, length).rotate([toDegrees(lean), 0, 0]).translate([x, y, z]);
}

/** The two large pipes, solid, or what is empty inside. */
function toRadiator(radius: number, longer = 0): Solid {
  return pipe(PUMP.outlet, radius, 64 + longer);
}

function fromRadiator(radius: number, longer = 0): Solid {
  return pipe(PUMP.inlet, radius, 66 + longer);
}

export function waterPumpBody(): Solid {
  const [lugZ, lugY] = LUG;
  const holes = union(...SCREWS.map(([z, y]) => cylinderX(3.6, 0, 400, { y, z })));
  const body = union(
    outline(0, PLATE.to, BODY.to),
    cylinderX(PIVOT.nose, BODY.to - 1, PIVOT.end, { y: PUMP_Y, z: PUMP_Z }),
    cylinderX(9, PLATE.to, BELT_PLANE - 20, { y: lugY, z: lugZ }),
    hull(
      cylinderX(6, PLATE.to, PLATE.to + 14, { y: lugY, z: lugZ }),
      cylinderX(9, PLATE.to, PLATE.to + 14, { y: HEAD_FACE + 15, z: -61 }),
    ),
    toRadiator(19),
    fromRadiator(15.5),
  ).subtract(union(
    delivery(),
    wayOut(),
    cylinderX(CHAMBER, ...INSIDE, { y: PUMP_Y, z: PUMP_Z }),
    toRadiator(15.5, 2),
    fromRadiator(12.5, 2),
    cylinderX(PIVOT.radius + 0.1, BODY.to - 10, 300, { y: PUMP_Y, z: PUMP_Z }),
    holes,
  ));
  const { fromPump, toPump } = WINDOWS;
  const plate = outline(0, PLATE.from, PLATE.to).subtract(union(
    boxBetween([0, heights(fromPump)[0], fromPump.z[0]], [400, heights(fromPump)[1], fromPump.z[1]]),
    boxBetween([0, heights(toPump)[0], toPump.z[0]], [400, heights(toPump)[1], -10]),
    holes,
  ));
  const screws = SCREWS.map(([z, y]) => union(
    hexNut(8).rotate([0, 0, -90]).translate([BODY.to, y, z]),
    cylinderX(3.5, HEAD_END - PUMP_SCREW_DEPTH + 0.5, BODY.to + 1, { y, z }),
  ));
  return union(body, finish('steel', union(plate, ...screws)));
}

const BLADES = 5;

/** Five blades on a golden disc, seen on the same photo. The hub of the pulley is on the other end of its shaft. */
export function waterPumpImpeller(): Solid {
  const [from, to] = [PLATE.to + 2, BODY.to - BODY.wall - 3];
  const blades = around(BLADES, 1).map((_, i) => (
    boxBetween([from, 6, -2], [to - 4, CHAMBER - 5, 2]).rotate([((i + 0.5) * 360) / BLADES, 0, 0])));
  const wheel = union(cylinderX(CHAMBER - 5, to - 5, to), cylinderX(13, from, to), ...blades);
  const slots = around(BLADES, 23).map(([y, z]) => cylinderX(5, to - 6, to + 1, { y, z }));
  return union(
    finish('brass', wheel.subtract(union(...slots))),
    cylinderX(PIVOT.radius, from + 2, HUB.to),
    cylinderX(HUB.radius, HUB.from, HUB.to),
    cylinderX(9, HUB.to - 1, HUB.to + 9),
  );
}

/** The large groove, for the belt of the alternator: that belt and the alternator are not drawn. */
const LARGE = { plane: 229, diameter: 142 };

/** Two pulleys on one hub, held by three screws. The belt of the camshaft runs on the small one. */
export function waterPumpPulley(): Solid {
  const small = groovedRim(2 * beltRadius.waterPump, BELT_WIDTH)
    .map(([radius, x]): ProfilePoint => [radius, BELT_PLANE + x]);
  const large = groovedRim(LARGE.diameter, BELT_WIDTH).map(([radius, x]): ProfilePoint => [radius, LARGE.plane + x]);
  const cup = turnedX([
    [27, LARGE.plane - 7],
    ...large,
    [60, LARGE.plane + 7],
    [58, LARGE.plane + 2],
    [33, LARGE.plane + 2],
    [33, BELT_PLANE - 7],
    ...small,
    [32, BELT_PLANE + 7],
    [32, HUB.to + 4],
    [9.2, HUB.to + 4],
    [9.2, HUB.to + 0.1],
    [27, HUB.to + 0.1],
  ]);
  const screws = around(3, 15)
    .map(([y, z]) => hexNut(7).rotate([0, 0, -90]).translate([HUB.to + 4, y, z]));
  return union(cup, finish('steel', union(...screws)));
}

/** On the end of the camshaft that comes out above the flywheel, with one bolt. */
export function camshaftPulley(): Solid {
  const rim = groovedRim(2 * beltRadius.camshaft, BELT_WIDTH)
    .map(([radius, x]): ProfilePoint => [radius, BELT_PLANE + x]);
  const wheel = turnedX([
    [CAM_SNOUT, BELT_PLANE - 18],
    [17, BELT_PLANE - 18],
    [17, BELT_PLANE - 2],
    [40, BELT_PLANE - 2],
    [40, BELT_PLANE - 7],
    ...rim,
    [40, BELT_PLANE + 7],
    [40, BELT_PLANE + 2],
    [17, BELT_PLANE + 2],
    [17, BELT_PLANE + 6],
    [CAM_SNOUT, BELT_PLANE + 6],
  ]);
  const bolt = finish('steel', union(
    cylinderX(15, BELT_PLANE + 6, BELT_PLANE + 9),
    hexNut(10).rotate([0, 0, -90]).translate([BELT_PLANE + 9, 0, 0]),
  ));
  return union(wheel, bolt);
}

/** The slot lets the arm slide, a nut locks it, and a screw at its end sets it. */
export function beltTensionerArm(): Solid {
  const [z, y] = beltTensioner;
  const [from, to] = [BELT_PLANE - 20, BELT_PLANE - 15];
  const [lugZ, lugY] = LUG;
  const slope = (lugY - y) / (lugZ - z);
  const end: SidePoint = [lugZ - 34, lugY - 34 * slope];
  function strip(radius: number, first: SidePoint, last: SidePoint): Solid {
    return hull(...[first, last].map(([across, up]) => cylinderX(radius, from - 1, to + 1, { y: up, z: across })));
  }
  const slot = strip(5, [lugZ - 24, lugY - 24 * slope], [lugZ + 14, lugY + 14 * slope]);
  const arm = hull(...[beltTensioner, end].map(([across, up]) => cylinderX(12, from, to, { y: up, z: across })));
  return union(
    finish('painted-steel', arm.subtract(slot)),
    cylinderX(5, to - 1, BELT_PLANE + 9, { y, z }),
    cylinderX(9, BELT_PLANE + 9, BELT_PLANE + 11, { y, z }),
    hexNut(9).rotate([0, 0, -90]).translate([to, lugY, lugZ]),
    // The setting screw goes in from the end of the arm
    drilled([
      [from + 2.5, end[1] - 16 * slope, end[0] - 16],
      [from + 2.5, end[1] + 16 * slope, end[0] + 16],
    ], 2.4),
  );
}

export function beltRoller(): Solid {
  const rim = groovedRim(2 * beltRadius.tensioner, BELT_WIDTH)
    .map(([radius, x]): ProfilePoint => [radius, BELT_PLANE + x]);
  return turnedX([
    [5.1, BELT_PLANE - 8],
    [12, BELT_PLANE - 8],
    [12, BELT_PLANE - 7],
    ...rim,
    [12, BELT_PLANE + 7],
    [12, BELT_PLANE + 8],
    [5.1, BELT_PLANE + 8],
  ]);
}

export function waterPumpBelt(): Solid {
  return vBeltLink(BELT_WIDTH);
}

/** Held on the side of the block by two screws. The lever that the camshaft pushes is hidden: it is not drawn. */
export function fuelPump({ x, y, face }: { x: number; y: number; face: number }): Solid {
  const middle = face + 34;
  const flange = hull(
    cylinderZ(20, face, face + 7, { x, y }),
    ...[-1, 1].map((side) => cylinderZ(12, face, face + 7, { x, y: y + side * 24 })),
  );
  const neck = hull(
    cylinderZ(15, face + 5, face + 7, { x, y }),
    cylinderY(14, y - 14, y + 18, { x, z: middle }),
  );
  const body = union(
    cylinderY(14, y - 26, y + 20, { x, z: middle }),
    hull(cylinderY(15, y + 14, y + 16, { x, z: middle }), cylinderY(29, y + 24, y + 28, { x, z: middle })),
    cylinderY(31, y + 28, y + 32, { x, z: middle }),
    hull(cylinderY(27, y + 32, y + 40, { x, z: middle }), cylinderY(20, y + 48, y + 52, { x, z: middle })),
  );
  const pipes = [-1, 1].map((side) => (
    cylinderX(4, x + Math.min(side * 24, side * 44), x + Math.max(side * 24, side * 44), { y: y + 40, z: middle })));
  const screws = [-1, 1].map((side) => hexNut(7).rotate([90, 0, 0]).translate([x, y + side * 24, face + 7]));
  return union(flange, neck, body, finish('steel', union(...pipes, ...screws)));
}
