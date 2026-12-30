import { toDegrees } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin, pipeSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  coneZ,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  turnedY,
  union,
  type Point,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import {
  COVER_FACE,
  cylinderPosition,
  CYLINDERS,
  DECK,
  HEAD_FACE,
  linkageOf,
  sideOf,
  STEM_END,
  tappetPosition,
  VALVE_FACE,
  VALVE_LEAN,
  valvePosition,
  VALVES,
  type ValveKind,
} from '../layout.ts';
import { MANIFOLD_NUTS, PORT_RADIUS, portCenter, portWay } from '../passages.ts';
import {
  COOLANT,
  CORNER_PORT,
  HEAD_BOLTS,
  HEAD_END,
  MANIFOLD_FACE,
  PLUG,
  PLUG_SIDE,
  PUMP_SCREW_DEPTH,
  PUMP_SCREWS,
  RISER_RADIUS,
  RISERS,
  ROCKER_STANDS,
  SPRING,
  STAND_FOOT,
  WINDOWS,
} from '../stations.ts';
import { SLIVER } from './outline.ts';
import { STAND_BOLT } from './valve-gear.ts';

/** Bare aluminium, open at the top like a tray. Read on photos C to G of the FIA form, and on an engine taken apart. */
const CELL = 3.6;
const ROUGH = 4;
/** The rim that the rocker cover presses. */
export const RIM = { from: -60, to: 66 };
/** The bottom of the tray, and the top of the pillars that the bolts press. Both from the joint face. */
const [FLOOR, BOLT_SEAT] = [59, 68];
/** Metal is left out under the inlet ports, above the edge of the block. */
const RELIEF = { from: 46, to: 118, height: 10, depth: -53 };

/**
 * The hollow above a piston, seen from below on photo G: from the middle of the cylinder towards the exhaust valve,
 * then towards the spark plug.
 */
const CHAMBER = [
  [2, 33.5],
  [28, 20],
  [35, 7],
  [34, -7],
  [27, -17],
  [-27, -22],
  [-34.5, -2],
  [-33.5, 12],
  [-25, 23],
] as const;
/** From the face of the closed valves up to the roof. */
const ROOF = 1;

function up(height: number): number {
  return HEAD_FACE + height;
}

/** What is drawn upright at the end of a stem goes to its place. */
function onStem(kind: ValveKind, cylinder: number, solid: Solid): Solid {
  return solid.rotate([-toDegrees(VALVE_LEAN), 0, 0])
    .translate([valvePosition(kind, cylinder), STEM_END[1], STEM_END[0]]);
}

/** Its roof is square to the stems of the valves: deep at the plug, and close to the piston on the other side. */
export function chamber(cylinder: number): Solid {
  const x = cylinderPosition(cylinder);
  const towardsExhaust = sideOf('exhaust', cylinder);
  const outline = CHAMBER.map(([across, z]) => (
    cylinderY(0.5, HEAD_FACE - 1, up(30), { x: x + towardsExhaust * across, z })));
  const under = boxBetween([-60, -60, -80], [60, ROOF, 80])
    .rotate([-toDegrees(VALVE_LEAN), 0, 0])
    .translate([x, VALVE_FACE[1], VALVE_FACE[0]]);
  return hull(...outline).intersect(under);
}

/** The seat and the guide of a valve, the hole of its spring, and the port that goes from one side of the head. */
function valvePlace(kind: ValveKind, cylinder: number): Solid {
  const [diameter, length] = kind === 'inlet'
    ? [facts.inletDiameter.value, facts.inletLength.value]
    : [facts.exhaustDiameter.value, facts.exhaustLength.value];
  const radius = diameter / 2;
  const turned = turnedY([
    [0, -length - 1],
    [radius + 0.4, -length - 1],
    [radius + 0.4, -length + 1.7],
    [radius - 2.9, -length + 4.9],
    [radius - 2.9, -length + 9],
    [0, -length + 9],
  ]);
  return onStem(kind, cylinder, union(
    turned,
    cylinderY(facts.stemDiameter.value / 2 + 0.1, -length, 0),
    cylinderY(facts.springDiameter.value / 2 + 1, -SPRING.seat, 30),
  ));
}

/** The opening on the milled side: round for the inlet, oval for the exhaust. */
export function portOpening(kind: ValveKind, cylinder: number, from: number, to: number): Solid {
  const { x, y } = portCenter(kind, cylinder);
  if (kind === 'inlet') return cylinderZ(facts.inletPortDiameter.value / 2, from, to, { x, y });
  return hull(...[-EXHAUST_PORT.straight, EXHAUST_PORT.straight].map((across) => (
    cylinderZ(EXHAUST_PORT.radius, from, to, { x: x + across, y }))));
}
/** Form 5313, group A, p. 14: 29 mm wide and 24 mm high. */
export const EXHAUST_PORT = { radius: 12, straight: 2.5 };

function port(kind: ValveKind, cylinder: number): Solid {
  const way = portWay(kind, cylinder);
  const through = way.slice(0, -1).map(([x, y, z]): Point => [x, y, z]);
  const radius = PORT_RADIUS[kind];
  const [x, y, z] = through.at(-1) ?? [0, 0, 0];
  const bounds = [[-190, HEAD_FACE, MANIFOLD_FACE - 2], [190, COVER_FACE, 30]] as const;
  return union(
    casting(pipeSkin(through, radius), bounds, 3),
    hull(
      cylinderZ(radius - 0.5, z - 1, z, { x, y }),
      portOpening(kind, cylinder, MANIFOLD_FACE - 1, MANIFOLD_FACE + 6),
    ),
  );
}

/** Along the axis of a spark plug, whose electrodes are at the origin. */
function plugWell(cylinder: number): Solid {
  return union(cylinderZ(7.1, -6, 30), coneZ([12.5, 15.5], 20, 90))
    .rotate([-facts.plugLean.value, 0, 0])
    .translate([cylinderPosition(cylinder), up(PLUG.up), PLUG.z]);
}

/** A rod goes up through the head, from its tappet to its rocker: where its axis is at a height. */
function rodAt(x: number, height: number): Point {
  const { foot, head } = linkageOf(0);
  const slope = (head[0] - foot[0]) / (head[1] - foot[1]);
  return [x, up(height), foot[0] + slope * (up(height) - foot[1])];
}
const RODS = VALVES.map(({ kind, cylinder }) => tappetPosition(kind, cylinder));
const ROD_HOLE = { bottom: 8.5, top: 7.5 };

function rodHole(x: number): Solid {
  const [low, high] = [rodAt(x, -1), rodAt(x, FLOOR + 6)];
  return hull(
    cylinderY(ROD_HOLE.bottom, low[1], low[1] + 1, { x, z: low[2] }),
    cylinderY(ROD_HOLE.top, high[1], high[1] + 1, { x, z: high[2] }),
  );
}

function skin(): Skin {
  const x = HEAD_END + ROUGH;
  function slab([bottom, top]: readonly [number, number], [from, to]: readonly [number, number], radius: number): Skin {
    return boxSkin(
      [0, up((bottom + top) / 2), (from + to) / 2],
      [x, (top - bottom) / 2, (to - from) / 2],
      radius,
    );
  }
  const columns = HEAD_BOLTS.filter(({ z }) => z > 0).map((bolt) => {
    const at = Math.sign(bolt.x) * Math.min(Math.abs(bolt.x), 170);
    return barSkin([at, up(6), 60], [at, up(64), 56], 13);
  });
  const wells = CYLINDERS.map((cylinder) => {
    const at = cylinderPosition(cylinder);
    const lean = Math.tan((facts.plugLean.value * Math.PI) / 180);
    return barSkin([at, up(PLUG.up + 12 * lean), PLUG.z + 12], [at, up(PLUG.up + 32 * lean), PLUG.z + 32], 19);
  });
  return blend(
    8,
    slab([-8, 13], [MANIFOLD_FACE - ROUGH, PLUG_SIDE], 4),
    slab([-8, 67], [MANIFOLD_FACE - ROUGH, 52], 5),
    slab([48, 78], [MANIFOLD_FACE - ROUGH, RIM.to], 5),
    ...columns,
    ...wells,
    // A wall all around each rod
    ...RODS.map((x) => barSkin(rodAt(x, 4), rodAt(x, 50), ROD_HOLE.bottom + 3.5)),
  );
}

export function cylinderHead(): Solid {
  const rough = casting(skin(), [[-196, up(-12), -80], [196, up(76), 96]], CELL);
  const far = 400;
  const milled = finish('machined-aluminium', union(
    boxBetween([-far, 0, -far], [far, HEAD_FACE, far]),
    boxBetween([-far, COVER_FACE, -far], [far, far * 2, far]),
    boxBetween([-far, 0, -far], [far, far, MANIFOLD_FACE]),
    ...[-1, 1].map((side) => {
      const x = side * (HEAD_END + far);
      return boxBetween([x - far, 0, -far], [x + far, far * 2, far]);
    }),
    ...CYLINDERS.flatMap((cylinder) => [chamber(cylinder), plugWell(cylinder)]),
    ...VALVES.map(({ kind, cylinder }) => valvePlace(kind, cylinder)),
    ...HEAD_BOLTS.map(({ x, z }) => union(
      cylinderY(5.6, 0, far, { x, z }),
      cylinderY(10.4, up(BOLT_SEAT), far, { x, z }),
    )),
    ...MANIFOLD_NUTS.map(([x, height]) => (
      cylinderZ(3.7, MANIFOLD_FACE - 1, MANIFOLD_FACE + 15, { x, y: up(height) }))),
    ...PUMP_SCREWS.map(([z, height]) => (
      cylinderX(3.6, HEAD_END - PUMP_SCREW_DEPTH, HEAD_END + 1, { y: up(height), z }))),
    ...ROCKER_STANDS.map((x) => union(
      boxBetween([x - 12.3, up(STAND_FOOT), -1.3], [x + 12.3, far, STAND_BOLT + 12.3]),
      cylinderY(4.3, up(STAND_FOOT - 15), far, { x, z: STAND_BOLT }),
    )),
  ));
  const cast = union(
    tray(),
    ...VALVES.map(({ kind, cylinder }) => port(kind, cylinder)),
    ...RODS.map(rodHole),
    ...[-1, 1].map((side) => boxBetween(
      [Math.min(side * RELIEF.from, side * RELIEF.to), 0, -far],
      [Math.max(side * RELIEF.from, side * RELIEF.to), up(RELIEF.height), RELIEF.depth],
    )),
    ...coolantWays(),
  );
  const solid = lighter(rough.subtract(milled).subtract(cast), SLIVER);
  return union(solid, ...headBolts());
}

/** The rockers work in it. Its floor goes round the bolts and carries the stands. */
function tray(): Solid {
  const [end, far] = [HEAD_END - 7, 600];
  const inside = hull(...[-end + 8, end - 8].flatMap((x) => (
    [RIM.from + 20, RIM.to - 15].map((z) => cylinderY(8, up(FLOOR), far, { x, z })))));
  const kept = union(
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(12, 0, up(BOLT_SEAT), { x, z })),
    ...ROCKER_STANDS.map((x) => boxBetween([x - 14, 0, -3], [x + 14, up(STAND_FOOT), STAND_BOLT + 14])),
  );
  return inside.subtract(kept);
}

function coolantWays(): Solid[] {
  const { z, radius } = COOLANT;
  const { fromPump, toPump } = WINDOWS;
  const slots = [-1, 1].map((side) => cornerSlot(side, HEAD_FACE - 1, up(8)));
  return [
    cylinderX(radius, -HEAD_END + 8, HEAD_END - 6, { y: up(COOLANT.up), z }),
    ...RISERS.flatMap(({ x, right, left }) => [
      hull(
        cylinderY(RISER_RADIUS, HEAD_FACE - 1, HEAD_FACE, { x, z: right }),
        cylinderY(RISER_RADIUS, up(COOLANT.up), up(COOLANT.up) + 1, { x, z }),
      ),
      // From the other side, it crosses the head between two hollows
      cylinderY(RISER_RADIUS, HEAD_FACE - 1, up(COOLANT.cross), { x, z: left }),
      cylinderZ(RISER_RADIUS, left - RISER_RADIUS, right, { x, y: up(COOLANT.cross) }),
    ]),
    ...slots,
    // At the front, it comes from the water pump through the end of the head
    boxBetween([160, HEAD_FACE - 1, fromPump.z[0]], [175, up(fromPump.up[1]), fromPump.z[1]]),
    boxBetween([160, up(fromPump.up[0]), fromPump.z[0]], [HEAD_END + 1, up(fromPump.up[1]), fromPump.z[1]]),
    // It goes back to the pump between the last two bolts
    boxBetween([167, up(toPump.up[0]), toPump.z[0]], [HEAD_END + 1, up(toPump.up[1]), toPump.z[1]]),
  ];
}

/** One of the long holes in the corners of the joint face. */
function cornerSlot(side: number, from: number, to: number): Solid {
  const radius = (CORNER_PORT.to - CORNER_PORT.from) / 2;
  const reach = CORNER_PORT.halfLength - radius;
  return hull(...[-reach, reach].map((along) => cylinderY(radius, from, to, {
    x: side * CORNER_PORT.x + along,
    z: CORNER_PORT.from + radius,
  })));
}

/** They go through the head and the gasket, into the block. */
function headBolts(): Solid[] {
  return HEAD_BOLTS.flatMap(({ x, z }) => [
    hexNut(10).translate([x, up(BOLT_SEAT), z]),
    finish('steel', cylinderY(4.9, DECK - 44, up(BOLT_SEAT) + 1, { x, z })),
  ]);
}

/** Its outline follows the top of the block, with one hole for each rod. */
export function headGasket(): Solid {
  const [bottom, top] = [DECK, HEAD_FACE];
  const thickness = [bottom, top] as const;
  function plate(x: number, from: number, to: number): Solid {
    return hull(...[-x, x].flatMap((side) => [from, to].map((z) => cylinderY(4, ...thickness, { x: side, z }))));
  }
  const corners = [-1, 1].map((side) => (
    hull(...[118, 177].flatMap((x) => [-65, -40].map((z) => cylinderY(4, ...thickness, { x: side * x, z }))))));
  const around = facts.linerDiameter.value / 2;
  const rings = CYLINDERS.map((cylinder) => {
    const x = cylinderPosition(cylinder);
    return finish('steel', cylinderY(around, bottom, top, { x }).subtract(cylinderY(36.2, 0, 400, { x })));
  });
  const holes = union(
    ...CYLINDERS.map((cylinder) => cylinderY(around, 0, 400, { x: cylinderPosition(cylinder) })),
    ...HEAD_BOLTS.map(({ x, z }) => cylinderY(5.6, 0, 400, { x, z })),
    ...VALVES.map(({ kind, cylinder }) => cylinderY(11, 0, 400, { x: tappetPosition(kind, cylinder), z: 59 })),
    ...RISERS.flatMap(({ x, right, left }) => [right, left].map((z) => cylinderY(RISER_RADIUS, 0, 400, { x, z }))),
    ...[-1, 1].map((side) => cornerSlot(side, 0, 400)),
  );
  return union(union(plate(177, -48, 75), ...corners).subtract(holes), ...rings);
}
