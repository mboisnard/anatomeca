import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { poppetValve } from '../../../modelling/poppet-valve.ts';
import { rocker } from '../../../modelling/pushrod-gear.ts';
import { boxBetween, cylinderX, cylinderZ, hull, turnedY, union, type Solid } from '../../../modelling/solid.ts';
import { coilY, tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { linkageOf, ROCKER_SHAFT, type ValveKind } from '../layout.ts';
import { ROCKER_ASIDE, ROCKER_BOX, SPRING } from '../stations.ts';

/** Drawn for the right bank, with the middle of its two cylinders at x = 0. */
const [SHAFT_OUT, SHAFT_Y] = ROCKER_SHAFT;
const SHAFT = { radius: 9, from: -87.5, to: facts.rockerShaftLength.value - 87.5 };
/** The two pillars of the shaft, each on its stud. */
export const SUPPORTS = [-45, 64.5] as const;
export const SUPPORT_STUD = { y: SHAFT_Y, foot: ROCKER_BOX.bottom + 6 };
const HUB = { radius: 12.5, width: 26 };

export function valveRocker(kind: ValveKind): Solid {
  return rocker(linkageOf(kind), {
    aside: ROCKER_ASIDE,
    shaftRadius: SHAFT.radius + 0.06,
    hub: HUB,
    rodBallRadius: 4.5,
    screwTipRadius: facts.screwTipRadius.value,
  }).mirror([1, 0, 0]);
}

/** One shaft for the four rockers of a head, with the spring that keeps the two inner ones apart. */
export function rockerShaft(): Solid {
  const at = { y: SHAFT_Y, z: SHAFT_OUT };
  const rod = cylinderX(SHAFT.radius, SHAFT.from, SHAFT.to, at);
  const pillars = SUPPORTS.map((x) => finish('aluminium', hull(
    cylinderX(12.4, x - 4.8, x + 4.8, at),
    boxBetween([x - 4.8, SHAFT_Y - 10, SUPPORT_STUD.foot], [x + 4.8, SHAFT_Y + 10, SUPPORT_STUD.foot + 2]),
  ).subtract(cylinderX(SHAFT.radius, x - 8, x + 8, at))));
  const nuts = SUPPORTS.map((x) => union(
    finish('steel', cylinderZ(4, SUPPORT_STUD.foot, SHAFT_OUT + 20, { x, y: SHAFT_Y })),
    hexNut(8).rotate([90, 0, 0]).translate([x, SHAFT_Y, SHAFT_OUT + 14]),
  ));
  const [left, right] = [-10.5, 29];
  const spring = coilY({ radius: 12.5, wire: 2.4, height: right - left, turns: 5, facets: [12, 6] })
    .rotate([0, 0, -90]).translate([left, SHAFT_Y, SHAFT_OUT]);
  const clips = [SHAFT.from + 4, SHAFT.to - 6].map((x) => cylinderX(12, x, x + 2, at));
  return union(rod, ...clips, ...nuts, ...pillars, finish('steel', spring));
}

export function valveOf(kind: ValveKind): Solid {
  return poppetValve({
    headDiameter: facts[`${kind}Diameter`].value,
    stemDiameter: facts.stemDiameter.value,
    length: facts[`${kind}Length`].value,
  });
}

/** Upright on y = 0, once pressed in place. One for each valve, its turns closer at one end. */
export function valveSpring(): Solid {
  const radius = facts.springDiameter.value / 2;
  return coilY({ radius, wire: 3.8, height: SPRING.length, turns: 5.5, facets: [14, 6] });
}

/** Held on the stem by two cones that enter its groove. Drawn under the tip of the valve, at the origin. */
export function springRetainer(): Solid {
  const stem = facts.stemDiameter.value / 2;
  const top = -SPRING.below + 2.6;
  return turnedY([
    [stem + 0.05, -10.5],
    [10.5, -10.5],
    [11, -SPRING.below],
    [16, -SPRING.below],
    [16, -SPRING.below + 1.8],
    [11, top],
    [stem + 0.05, top],
  ], 28);
}

/** Pressed out of sheet, with a groove across its middle. */
export function rockerCover(): Solid {
  const [outside, inside] = [0, 1.4].map(domed);
  const rim = boxRing();
  return union(outside?.subtract(inside ?? outside) ?? rim, rim);
}

function domed(wall: number): Solid {
  const { face, end } = ROCKER_BOX;
  return union(...COVER_HALVES.map(([from, to]) => hull(
    coverSlab([from + wall, to - wall], [-104 + wall, 12 - wall], [face - (wall ? 1 : 0), face + 12]),
    coverSlab([from + 7 + wall, to - 7 - wall], [-97 + wall, 2 - wall], [face, end - 10]),
    coverSlab([from + 16 + wall, to - 16 - wall], [-84 + wall, -12 - wall], [face, end - wall]),
  )), hull(
    coverSlab([-14, 14], [-100 + wall, 8 - wall], [face - (wall ? 1 : 0), face + 12]),
    coverSlab([-14, 14], [-80 + wall, -16 - wall], [face, end - 6 - wall]),
  ));
}

/** Two pressed bulges with the wire of the clip between them. */
const COVER_HALVES = [[-116, -4], [4, 116]] as const;

function coverSlab(
  [left, right]: readonly [number, number],
  [low, high]: readonly [number, number],
  [from, to]: readonly [number, number],
): Solid {
  const corner = 10;
  return hull(...[left + corner, right - corner].flatMap((x) => [low + corner, high - corner].map((y) => (
    cylinderZ(corner, from, to, { x, y })))));
}

/** The edge that presses on the head. */
function boxRing(): Solid {
  const { face } = ROCKER_BOX;
  const [half, top, foot] = [118, 14, -106];
  const outline = coverSlab([-half, half], [foot, top], [face + 0.02, face + 2]);
  return outline.subtract(coverSlab([-half + 5.5, half - 5.5], [foot + 5.5, top - 5.5], [face, face + 3]));
}

/** Where the clip of the cover turns, in both ends of the head. */
export const CLIP_HOLE = { y: -46, z: ROCKER_BOX.face - 14 };

/** The spring wire that holds the cover: it turns down in the two ends of the head. */
export function coverClip(): Solid {
  const { face, end } = ROCKER_BOX;
  const ends = ROCKER_BOX.halfLength + 5;
  return tube([
    [-ends + 8, -46, face - 14],
    [-ends, -46, face - 14],
    [-ends, -46, face + 6],
    [-ends + 2, -46, end - 16],
    [-ends + 24, -46, end + 2.1],
    [0, -46, end + 2.1],
    [ends - 24, -46, end + 2.1],
    [ends - 2, -46, end - 16],
    [ends, -46, face + 6],
    [ends, -46, face - 14],
    [ends - 8, -46, face - 14],
  ], { radius: 2, steps: 60, sides: 8 });
}
