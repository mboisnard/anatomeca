import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, pipeSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  coneX,
  cylinderX,
  cylinderZ,
  hull,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { coilY, smoothLine, tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { CYLINDERS, valvePosition } from '../layout.ts';
import { HEAD_BACK, intakePipe, PLENUM, PORT_HEIGHT } from '../passages.ts';
import { port } from './castings.ts';

/** Outlines come from photos C, D and E of the FIA form. Its drawing I gives the port and the place of the screws. */
const WALL = 4;
const CELL = 5;
const FLANGE = 10;
/** The two bores are one above the other, as the height of the body on photo C suggests. */
const PRIMARY = { y: PLENUM.y + 24, radius: facts.primaryThrottleDiameter.value / 2 };
const SECONDARY = { y: PLENUM.y - 21, radius: facts.secondaryThrottleDiameter.value / 2 };
const BODY = { from: PLENUM.to + 8, plates: PLENUM.to + 32, to: PLENUM.to + 58 };

/** The screws are 25 mm on each side of the port, slightly above its middle: the two pipes in the middle share one. */
function screws(cylinder: number): { x: number; y: number }[] {
  return [-25, 25].map((side) => ({ x: valvePosition('inlet', cylinder) + side, y: PORT_HEIGHT + 9 }));
}

function flange(cylinder: number): Solid {
  const x = valvePosition('inlet', cylinder);
  return hull(
    cylinderZ(20, HEAD_BACK - FLANGE, HEAD_BACK, { x, y: PORT_HEIGHT - 2 }),
    ...screws(cylinder).map((at) => cylinderZ(9, HEAD_BACK - FLANGE, HEAD_BACK, at)),
  );
}

/** Oval, around both bores. */
function throttleFlange(from: number, to: number, margin: number): Solid {
  return hull(...[PRIMARY, SECONDARY].map(({ y, radius }) => cylinderX(radius + margin, from, to, { y, z: PLENUM.z })));
}

function throttleScrews(): { y: number; z: number }[] {
  return [40, -38].flatMap((up) => [-22, 22].map((side) => ({ y: PLENUM.y + up, z: PLENUM.z + side })));
}

export function intakeManifold(): Solid {
  const pipes = CYLINDERS.map((cylinder) => smoothLine(intakePipe(cylinder), 14));
  const { y, z, radius, from, to } = PLENUM;
  const skin = blend(
    16,
    barSkin([from + radius, y, z], [to - radius, y, z], radius),
    ...pipes.map((through) => pipeSkin(through, [29, 19])),
  );
  const rough = casting(skin, [[from - 10, PORT_HEIGHT - 40, -200], [150, y + 50, HEAD_BACK + 20]], CELL)
    .subtract(boxBetween([-300, 0, HEAD_BACK], [300, 600, 0]).intersect(boxBetween([-300, 0, -200], [300, 340, 0])));
  const inside = union(
    coneX([radius - 12, radius - WALL], from + 12, from + 40, { y, z }),
    cylinderX(radius - WALL, from + 39, to + 20, { y, z }),
    ...pipes.map((through) => tube(through, { radius: 16, steps: 16, sides: 16 })),
    ...CYLINDERS.map((cylinder) => port('inlet', cylinder, HEAD_BACK - 30, HEAD_BACK + 10)),
  );
  const bolts = CYLINDERS.flatMap(screws);
  const chamberEnd = cylinderX(radius, to - radius, to, { y, z });
  const body = union(rough, chamberEnd, ...CYLINDERS.map(flange), throttleFlange(to - 2, to + 8, 11))
    .subtract(inside)
    .subtract(union(...bolts.map((at) => cylinderZ(4.2, HEAD_BACK - 40, HEAD_BACK + 1, at))));
  const nuts = bolts.map((at) => hexNut(8).rotate([-90, 0, 0]).translate([at.x, at.y, HEAD_BACK - FLANGE]));
  return union(body, finish('steel', union(...nuts)));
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
