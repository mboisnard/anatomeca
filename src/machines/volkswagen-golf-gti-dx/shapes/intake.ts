import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin, pipeSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderZ,
  hull,
  lighter,
  pressed,
  union,
  type Point,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { coilY, smoothLine } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { CYLINDERS } from '../layout.ts';
import { HEAD_BACK, intakePipe, PLENUM, portCenter } from '../passages.ts';
import { port, SLIVER } from './castings.ts';

/** Outlines come from photos C, D, E and I of the FIA form. Its drawing I gives the port and places the screws. */
const WALL = 4;
/** Radius of the inside of a pipe. */
const PASSAGE = 16;
const CELL = 5;
const FLANGE = 10;
/** Of the washers of the nuts. The pipes leave them the room to turn. */
const NUT = 6.5;
/** Where the pipes melt into the flange. */
const FILLET = 7;
/** The two bores are one above the other, as the height of the body on photo C suggests. */
const PRIMARY = { y: PLENUM.y + 24, radius: facts.primaryThrottleDiameter.value / 2 };
const SECONDARY = { y: PLENUM.y - 21, radius: facts.secondaryThrottleDiameter.value / 2 };
const BODY = { from: PLENUM.to + 8, plates: PLENUM.to + 32, to: PLENUM.to + 58 };

/** The screws are 24 mm on each side of a port, slightly above its middle. There is none between the middle two. */
function screws(cylinder: number): { x: number; y: number }[] {
  const { x, y } = portCenter('inlet', cylinder);
  return [-24, 24].map((side) => ({ x: x + side, y: y + 7 })).filter((at) => Math.abs(at.x) > 24);
}

/** Radius of the arches: as wide as the nuts on each side allow. */
const ARCH = { inside: 12.4, outside: 18.4 };

/** One plate for the four ports. It arches over the exhaust ports, to leave room for the flanges of their manifold. */
function flange(): Solid {
  const [from, to] = [HEAD_BACK - FLANGE, HEAD_BACK];
  const eyes = CYLINDERS.map((cylinder) => hull(
    ...[-2, 2].map((up) => cylinderZ(24, from, to, { x: portCenter('inlet', cylinder).x, y: portCenter('inlet', cylinder).y + up })),
    ...screws(cylinder).map((at) => cylinderZ(7.5, from, to, at)),
  ));
  const middle = CYLINDERS.slice(1, -1).map((cylinder) => portCenter('inlet', cylinder));
  const arches = CYLINDERS.slice(1, -1).map((cylinder) => {
    const { x: over } = portCenter('exhaust', cylinder);
    // From the screw on one side of the exhaust port to the screw on the other
    const feet = CYLINDERS.flatMap(screws).sort((a, b) => Math.abs(a.x - over) - Math.abs(b.x - over)).slice(0, 2);
    const [left = { x: over, y: 0 }, right = left] = feet;
    return { feet, x: (left.x + right.x) / 2, y: left.y + 6 };
  });
  return union(
    ...eyes,
    hull(...middle.map(({ x, y }) => cylinderZ(12, from, to, { x, y: y + 4 }))),
    ...arches.map(({ feet, x, y }) => (
      hull(cylinderZ(ARCH.outside, from, to, { x, y }), ...feet.map((foot) => cylinderZ(7.5, from, to, foot))))),
  ).subtract(union(...arches.map(({ x, y }) => (
    hull(...[y, y - 40].map((up) => cylinderZ(ARCH.inside, from - 1, to + 1, { x, y: up })))))));
}

/** Thin walls join the pipes, from the flange to the chamber. */
function webs(): Solid {
  const lines = CYLINDERS.map((cylinder) => intakePipe(cylinder).slice(1, -1));
  return union(...lines.slice(1).flatMap((line, i) => line.slice(1).map((point, j) => {
    const corners = [point, line[j], lines[i]?.[j], lines[i]?.[j + 1]];
    return pressed(corners.filter((corner): corner is Point => corner !== undefined), 2);
  })));
}

/** Where the round pipe starts to take the shape of the port, still on the axis of the pipe. */
function mouth(cylinder: number): { x: number; y: number; z: number } {
  const { x, y } = portCenter('inlet', cylinder);
  return { x, y: y + 9, z: HEAD_BACK - 32 };
}

/** The passage goes from round to oval without leaving its wall. */
function intoPort(cylinder: number): Solid {
  const { x, y, z } = mouth(cylinder);
  return hull(cylinderZ(PASSAGE, z, z + 1, { x, y }), port('inlet', cylinder, HEAD_BACK - 3, HEAD_BACK + 10));
}

/** The outside of the pipe follows, down to the flange. */
function portSkin(cylinder: number): Skin {
  const { x, y, z } = mouth(cylinder);
  const port = portCenter('inlet', cylinder);
  const radius = facts.inletPortWidth.value / 2;
  const straight = facts.inletPortHeight.value / 2 - radius;
  return blend(4, ...[-straight, straight].map((up) => (
    barSkin([x, y, z], [x, port.y + up, HEAD_BACK - FLANGE / 2], radius + WALL))));
}

/** A casting has no sharp corner where the pipe meets the flange. The flange itself is milled, and drawn apart. */
function ontoFlange(cylinder: number): Skin {
  const { x, y } = portCenter('inlet', cylinder);
  return blend(FILLET, portSkin(cylinder), boxSkin([x, y, HEAD_BACK - FLANGE + 11.6], [30, 30, 10], 2));
}

/** Oval, around both bores. */
function throttleFlange(from: number, to: number, margin: number): Solid {
  return hull(...[PRIMARY, SECONDARY].map(({ y, radius }) => cylinderX(radius + margin, from, to, { y, z: PLENUM.z })));
}

function throttleScrews(): { y: number; z: number }[] {
  return [40, -38].flatMap((up) => [-22, 22].map((side) => ({ y: PLENUM.y + up, z: PLENUM.z + side })));
}

/** The core of the casting: the chamber widens into each pipe, without an edge that would hold the air back. */
function insideOf(pipes: readonly Point[][]): Solid {
  const { y, z, radius, from, to } = PLENUM;
  const chamber = barSkin([from + radius, y, z], [to - radius, y, z], radius - WALL);
  const skin = blend(2, ...pipes.map((through) => blend(12, chamber, pipeSkin(through, PASSAGE))));
  return union(
    casting(skin, [[from, portCenter('inlet', 1).y - 25, -200], [150, y + 50, HEAD_BACK + 5]], CELL),
    cylinderX(radius - WALL, to - radius, to - WALL, { y, z }),
  );
}

export function intakeManifold(): Solid {
  const pipes = CYLINDERS.map((cylinder) => smoothLine(intakePipe(cylinder), 14));
  const { y, z, radius, from, to } = PLENUM;
  const chamber = barSkin([from + radius, y, z], [to - radius, y, z], radius);
  // Each pipe melts into the chamber, not into its neighbours
  const skin = blend(3, ...CYLINDERS.map((cylinder, i) => (
    blend(18, chamber, blend(4, pipeSkin((pipes[i] ?? []).slice(0, -1), PASSAGE + WALL), ontoFlange(cylinder))))));
  const rough = casting(skin, [[from - 10, portCenter('inlet', 1).y - 40, -200], [150, y + 50, HEAD_BACK + 20]], CELL)
    .subtract(boxBetween([-300, 0, HEAD_BACK - FLANGE], [300, 340, 0]))
    .subtract(union(...CYLINDERS.flatMap(screws).map((at) => (
      cylinderZ(NUT + 0.3, HEAD_BACK - FLANGE - 13, HEAD_BACK, at)))));
  const inside = union(
    insideOf(pipes),
    // The bores are taller than the chamber but narrower: metal closes what is left on each side
    throttleFlange(to - WALL - 1, to + 20, 0),
    ...CYLINDERS.map(intoPort),
  );
  const bolts = CYLINDERS.flatMap(screws);
  // The chamber widens into the flange of the throttle body, without a step
  const chamberEnd = hull(cylinderX(radius, to - radius, to, { y, z }), throttleFlange(to - 1, to, 11));
  const body = union(rough, chamberEnd, flange(), webs(), throttleFlange(to - 1 - 2 * WALL, to + 8, 11))
    .subtract(inside)
    .subtract(union(...bolts.map((at) => cylinderZ(4.2, HEAD_BACK - FLANGE - 1, HEAD_BACK + 1, at))));
  const nuts = bolts.flatMap((at) => [
    hexNut(NUT).rotate([-90, 0, 0]).translate([at.x, at.y, HEAD_BACK - FLANGE]),
    cylinderZ(4, HEAD_BACK - FLANGE - 1, HEAD_BACK, at),
  ]);
  return union(lighter(body, SLIVER), finish('steel', union(...nuts)));
}

/** Two bores, each with its plate, its shaft and its lever. The plates are drawn almost closed, as at idle. */
export function throttleBody(): Solid {
  const { from, plates, to } = BODY;
  const bores = [PRIMARY, SECONDARY];
  const housing = union(
    throttleFlange(from, from + 8, 11),
    throttleFlange(from + 6, to - 12, 5),
    throttleFlange(to - 13, to, 6),
    ...bores.map(({ y }) => cylinderZ(8, PLENUM.z - 34, PLENUM.z + 34, { x: plates, y })),
  ).subtract(union(...bores.map(({ y, radius }) => cylinderX(radius, from - 1, to + 1, { y, z: PLENUM.z }))));

  const discs = bores.map(({ y, radius }) => (
    cylinderX(radius - 0.2, -1, 1).rotate([0, 0, 8]).translate([plates, y, PLENUM.z])));
  const shafts = bores.map(({ y }) => cylinderZ(4, PLENUM.z - 46, PLENUM.z + 38, { x: plates, y }));
  const levers = bores.map(({ y }, i) => hull(
    cylinderZ(9, PLENUM.z - 45, PLENUM.z - 42, { x: plates, y }),
    cylinderZ(5, PLENUM.z - 45, PLENUM.z - 42, { x: plates + 18 - 6 * i, y: y + 14 }),
  ));
  const springs = bores.map(({ y }) => coilY({ radius: 9, wire: 1.6, height: 7, turns: 3 })
    .rotate([90, 0, 0]).translate([plates, y, PLENUM.z - 42]));
  const nuts = throttleScrews().map(({ y, z }) => hexNut(6).rotate([0, 0, -90]).translate([from + 8, y, z]));
  return union(
    housing,
    finish('brass', union(...discs)),
    finish('steel', union(...shafts, ...levers, ...springs, ...nuts)),
  );
}
