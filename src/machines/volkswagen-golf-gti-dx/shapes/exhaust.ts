import { toRadians } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, pipeSkin } from '../../../modelling/skin.ts';
import {
  casting,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  pressed,
  union,
  type Point,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine, tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { CYLINDERS } from '../layout.ts';
import { exhaustArm, HEAD_BACK, OUTLET, portCenter } from '../passages.ts';
import { SLIVER } from './castings.ts';

/** Outlines come from photos J of the FIA form, on its pages 12 and 27. Its drawing III gives the ports and flanges. */
const PASSAGE = 14.5;
const WALL = 4.5;
const CELL = 4.5;
const FLANGE = 13;
/** From the middle of a port to its two studs. */
const SCREWS = { above: 33.5, below: -33.8 };
/** The studs of the outlet: three on each side of the two bores. */
const STUDS = [-58, 0, 58].flatMap((x) => [-32, 32].map((z) => ({ x, z })));
/** Below the outlet face, whose own frame has y pointing out of the engine: how deep the casting and its inside go. */
const BODY = { depth: 38, inside: 31, plate: 13 };

function flange(cylinder: number): Solid {
  const { x, y } = portCenter('exhaust', cylinder);
  function disc(radius: number, up: number): Solid {
    return cylinderZ(radius, HEAD_BACK - FLANGE, HEAD_BACK, { x, y: y + up });
  }

  return union(
    hull(disc(21.5, 0), disc(13, SCREWS.below)),
    // A narrow neck, that fits under the arch of the intake
    hull(disc(10, 0), disc(10, SCREWS.above)),
  );
}

/** The passage of the manifold is a millimetre wider than that of the head, then turns round. */
function intoArm(cylinder: number): Solid {
  const { x, y } = portCenter('exhaust', cylinder);
  const radius = facts.exhaustManifoldPortWidth.value / 2;
  const straight = facts.exhaustManifoldPortHeight.value / 2 - radius;
  const [, , start = [x, y, HEAD_BACK - 22]] = exhaustArm(cylinder);
  return hull(
    ...[-straight, straight].map((up) => cylinderZ(radius, HEAD_BACK - 3, HEAD_BACK + 1, { x, y: y + up })),
    cylinderZ(PASSAGE, start[2], start[2] + 1, { x: start[0], y: start[1] }),
  );
}

function armSkin(cylinder: number): Skin {
  const { x, y } = portCenter('exhaust', cylinder);
  const root = [-5, 5].map((up) => barSkin([x, y + up, HEAD_BACK - 4], [x, y - 6, HEAD_BACK - 20], PASSAGE + WALL));
  return blend(5, ...root, pipeSkin(smoothLine(exhaustArm(cylinder), 16).slice(1), PASSAGE + WALL));
}

/** Each arm carries a thin rib along both of its edges. */
function ribs(cylinder: number): Solid[] {
  const line = smoothLine(exhaustArm(cylinder), 12).slice(2, -2);
  return [-1, 1].map((side) => tube(line.map(([x, y, z], i): Point => {
    const [before, after] = [line[i - 1] ?? [x, y, z], line[i + 1] ?? [x, y, z]];
    const [alongX, alongZ] = [after[0] - before[0], after[2] - before[2]];
    const length = Math.hypot(alongX, alongZ);
    return [x + (side * 14 * alongZ) / length, y - 13, z - (side * 14 * alongX) / length];
  }), { radius: 2.4, steps: 14, sides: 8 }));
}

/** A bar links the four flanges at the bottom, and a thin wall closes the space between two arms. */
function bracing(): Solid {
  const [first, , , last] = CYLINDERS.map((cylinder) => portCenter('exhaust', cylinder));
  const y = (first?.y ?? 0) - 27;
  const bar = pressed([[first?.x ?? 0, y, HEAD_BACK - 9], [last?.x ?? 0, y, HEAD_BACK - 9]], 6);
  const walls = CYLINDERS.slice(1).map((cylinder) => {
    const pair = [cylinder - 1, cylinder].map((side) => exhaustArm(side));
    const corners = pair.flatMap((arm) => [arm[0], arm[4]]).filter((corner) => corner !== undefined);
    return pressed(corners.map(([x, up, z]): Point => (
      z === HEAD_BACK ? [x, up - 27, HEAD_BACK - 9] : [x, up - 4, z])), 2.5);
  });
  return union(bar, ...walls);
}

/** Drawn around the middle of the outlet, facing up, then leaned to its place. */
function inPlace(solid: Solid): Solid {
  return solid.rotate([180 + OUTLET.lean, 0, 0]).translate([0, OUTLET.y, OUTLET.z]);
}

/** The outline of the outlet goes in between the studs. */
function outletBlock(margin: number, from: number, to: number): Solid {
  const bore = facts.exhaustOutletDiameter.value / 2;
  const around = hull(...[-1, 1].map((side) => cylinderY(bore + margin - 2, from, to, { x: side * OUTLET.bore })));
  const lugs = [-58, 0, 58].map((x) => hull(...[-32, 32].map((z) => cylinderY(margin, from, to, { x, z }))));
  return union(around, ...lugs);
}

/** What the arms melt into, behind the outlet. */
function bodySkin(radius: number): Skin {
  const lean = toRadians(OUTLET.lean);
  const [y, z] = [OUTLET.y + 26 * Math.cos(lean), OUTLET.z + 26 * Math.sin(lean)];
  return barSkin([-38, y, z], [38, y, z], radius);
}

/** The core of the casting: the four passages open into one chamber, without an edge that would hold the gases back. */
function insideOf(bounds: readonly [Point, Point]): Solid {
  return casting(blend(2, ...CYLINDERS.map((cylinder) => (
    blend(12, bodySkin(27 - WALL), pipeSkin(smoothLine(exhaustArm(cylinder).slice(2), 14), PASSAGE))))), bounds, CELL);
}

/** Both bores open from one chamber. */
function outletInside(): Solid {
  const bore = facts.exhaustOutletDiameter.value / 2;
  const sides = [-1, 1].map((side) => ({ x: side * OUTLET.bore }));
  return union(
    ...sides.map((at) => cylinderY(bore, -20, 1, at)),
    hull(...sides.map((at) => cylinderY(bore - 2, -BODY.inside, -19, at))),
  );
}

/** What holds the heat shield and the strut: a boss behind each outer port and one on the outlet, two with a stud. */
function bosses(): Solid {
  const [first, , , last] = CYLINDERS.map((cylinder) => portCenter('exhaust', cylinder));
  const [y, z] = [(first?.y ?? 0) + 5, HEAD_BACK - 72];
  const places = [{ x: first?.x ?? 0, stud: false }, { x: last?.x ?? 0, stud: true }];
  return union(...places.flatMap(({ x, stud }) => {
    const inwards = x - Math.sign(x) * 14;
    const boss = hull(cylinderZ(9, z, z + 1, { x, y }), cylinderZ(11, z + 32, z + 33, { x: inwards, y: y - 8 }));
    return stud ? [boss, finish('steel', cylinderZ(4, z - 16, z + 2, { x, y }))] : [boss];
  }));
}

export function exhaustManifold(): Solid {
  // Each arm melts into the body, not into its neighbours
  const skin = blend(3, ...CYLINDERS.map((cylinder) => blend(16, bodySkin(27), armSkin(cylinder))));
  const { z } = OUTLET;
  const bounds = [[-185, OUTLET.y - 25, z - 30], [185, OUTLET.y + 80, HEAD_BACK + 20]] as const;
  const arms = casting(skin, bounds, CELL)
    .trimByPlane([0, 0, -1], 1 - HEAD_BACK);
  const body = union(
    inPlace(outletBlock(10, -BODY.plate, 0)),
    inPlace(outletBlock(8, -BODY.depth, -BODY.plate + 1)),
  );
  const outside = inPlace(cylinderY(200, 0, 80));
  const inside = union(
    inPlace(outletInside()),
    insideOf(bounds),
    ...CYLINDERS.map(intoArm),
  );
  const fixings = CYLINDERS.flatMap((cylinder) => {
    const { x, y } = portCenter('exhaust', cylinder);
    return Object.values(SCREWS).map((up) => ({ x, y: y + up }));
  });
  // Drilled, then cleared around each nut, where a spanner has to turn
  const holes = fixings.flatMap((at) => [
    cylinderZ(4.5, HEAD_BACK - FLANGE - 1, HEAD_BACK + 1, at),
    cylinderZ(8.5, HEAD_BACK - FLANGE - 20, HEAD_BACK - FLANGE, at),
  ]);
  const nuts = fixings.flatMap(({ x, y }) => [
    hexNut(8).rotate([-90, 0, 0]).translate([x, y, HEAD_BACK - FLANGE]),
    cylinderZ(4, HEAD_BACK - FLANGE - 1, HEAD_BACK, { x, y }),
  ]);
  const studs = STUDS.map((at) => cylinderY(4, -8, 26, at));
  return union(
    lighter(union(arms, body, bracing(), bosses(), ...CYLINDERS.map(flange), ...CYLINDERS.flatMap(ribs))
      .subtract(union(inside, outside, ...holes)), SLIVER),
    finish('steel', union(inPlace(union(...studs)), ...nuts)),
  );
}
