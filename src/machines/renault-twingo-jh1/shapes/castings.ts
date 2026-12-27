import type { Vector } from '../../../core/vector.ts';
import { socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { cylinderX, hull, plateX, turnedX, union, type Axis, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { axes } from '../layout.ts';
import { along } from './section.ts';
import { IDLER_BORE, RODS } from './selection.ts';

/** Of the castings, in millimetres. */
const WALL = 4.5;

interface Circle {
  y: number;
  z: number;
  radius: number;
}

function around([, y, z]: Vector, radius: number): Circle {
  return { y, z, radius };
}

function at([, y, z]: Vector): Axis {
  return { y, z };
}

const { primary, secondary, idler, differential } = axes;
/** What the wall goes around: the wheels, the forks and their rods. */
const MECHANISM = [
  around(primary, 50),
  around(secondary, 58),
  around(idler, 37),
  { ...RODS.firstSecond, radius: 14 },
  { ...RODS.thirdFourth, radius: 14 },
  { ...RODS.fifth, radius: 13 },
];
const END = [around(primary, 49.5), around(secondary, 44), { ...RODS.fifth, radius: 14 }];
const RING = around(differential, 100);
const JOINT_CIRCLES = [...MECHANISM, RING];

interface Wrap {
  /** Added to each circle at the start and at the end. */
  grown?: readonly [number, number];
  /** Radius of the edges at the start and at the end. */
  edges?: readonly [number, number];
}

/** A wall stretched around circles, as a belt would be. A casting has no sharp edge. */
function wrapped(circles: readonly Circle[], from: number, to: number, wrap: Wrap = {}): Solid {
  const { grown: [first, last] = [0, 0], edges: [near, far] = [0, 0] } = wrap;
  function layer(x: number, grown: number): Solid[] {
    return circles.map(({ y, z, radius }) => cylinderX(radius + grown, x, x + 0.01, { y, z }));
  }
  const round = [0, 30, 60, 90].map((degrees) => (degrees * Math.PI) / 180);
  return hull(
    ...round.flatMap((angle) => [
      ...layer(from + near * (1 - Math.sin(angle)), first - near * (1 - Math.cos(angle))),
      ...layer(to - 0.01 - far * (1 - Math.sin(angle)), last - far * (1 - Math.cos(angle))),
    ]),
  );
}

/** A hole whose wall is machined. */
function bored(radius: number, from: number, to: number, axis: Axis): Solid {
  return finish('machined-aluminium', cylinderX(radius, from, to, axis));
}

interface OutlinePoint {
  y: number;
  z: number;
  /** Where the wall faces, from the top, in radians. */
  facing: number;
}

/** Points spread evenly along the wall, at a distance from it. */
function spread(circles: readonly Circle[], away: number, count: number): OutlinePoint[] {
  const outline = Array.from({ length: 720 }, (_, i): OutlinePoint => {
    const facing = (i / 720) * 2 * Math.PI;
    const [cos, sin] = [Math.cos(facing), Math.sin(facing)];
    function reach({ y, z, radius }: Circle): number {
      return y * cos + z * sin + radius;
    }
    const outermost = circles.reduce((best, circle) => (reach(circle) > reach(best) ? circle : best));
    const distance = outermost.radius + away;
    return { y: outermost.y + distance * cos, z: outermost.z + distance * sin, facing };
  });
  const lengths = outline.map(({ y, z }, i) => {
    const before = outline.at(i - 1) ?? { y, z };
    return Math.hypot(y - before.y, z - before.z);
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return Array.from({ length: count }, (_, i) => {
    const target = ((i + 0.5) / count) * total;
    let travelled = 0;
    const next = lengths.findIndex((length) => (travelled += length) >= target);
    const [end, start] = [outline[next], outline.at(next - 1)];
    if (!start || !end) throw new RangeError('The outline is too short');
    const share = 1 - (travelled - target) / (lengths[next] ?? 1);
    return {
      y: start.y + (end.y - start.y) * share,
      z: start.z + (end.z - start.z) * share,
      facing: start.facing,
    };
  });
}

/** Where the two halves of the casing are screwed together. */
const JOINT = along(562);
const FLANGE = 10;
/** The edge that each half turns outwards there, as wide as the ribs that end on it. */
const EDGE = 10;
const JOINT_SCREWS = spread(JOINT_CIRCLES, FLANGE, 14);
const BELL = 137;
const MOUTH = along(790);
const MOUTH_SCREWS = spread([around(primary, BELL)], 11, 8);

/** A thin wall standing on the casing, from one height to another. */
function rib(
  { y, z, facing }: OutlinePoint,
  [from, to]: readonly [number, number],
  heights: readonly [number, number],
): Solid {
  const foot = 5;
  function slab(x: number, height: number): Solid {
    return plateX([[-1.4, height], [1.4, height], [2.6, -foot], [-2.6, -foot]], x, x + 0.01);
  }
  return hull(slab(from, heights[0]), slab(to, heights[1]))
    .rotate([(facing * 180) / Math.PI, 0, 0]).translate([0, y, z]);
}

/** The half that holds the wheels. Both bearings sit in its end wall. */
export function gearCasing(): Solid {
  const floor = along(213);
  const outside = union(
    wrapped(END, along(196), along(216), { edges: [1.5, 0] }),
    wrapped(MECHANISM, along(205), JOINT, { grown: [WALL, WALL + 4], edges: [6, 0] }),
    wrapped([RING], along(501), JOINT, { grown: [WALL, WALL], edges: [7, 0] }),
    wrapped([around(differential, 47)], along(457), along(520), { edges: [2, 0] }),
    wrapped([around(differential, 56)], along(494), along(520), { edges: [4, 0] }),
    wrapped([around(primary, 36)], along(177), along(214), { edges: [1, 0] }),
    wrapped([around(secondary, 36)], along(177), along(214), { edges: [1, 0] }),
    wrapped(JOINT_CIRCLES, along(549), JOINT, { grown: [EDGE, EDGE], edges: [2, 0] }),
    ...JOINT_SCREWS.map(({ y, z }) => wrapped([{ y, z, radius: 8.5 }], along(533), JOINT, { edges: [3, 0] })),
    ...spread(MECHANISM, WALL, 11).map((point) => rib(point, [along(222), along(553)], [1.5, EDGE - WALL])),
    ...spread([RING], WALL, 14).map((point) => rib(point, [along(516), along(553)], [0, EDGE - WALL])),
  );
  const inside = union(
    wrapped(MECHANISM, floor, JOINT + 1, { grown: [0, 4], edges: [4, 0] }),
    wrapped([RING], along(512), JOINT + 1, { edges: [5, 0] }),
  );
  const seat = facts.shaftBearingDiameter.value / 2 + 0.02;
  return outside.subtract(inside).subtract(union(
    bored(seat, along(170), floor + 0.1, at(primary)),
    bored(seat, along(170), floor + 0.1, at(secondary)),
    ...Object.values(RODS).map((rod) => bored(6.1, along(150), along(240), rod)),
    bored(IDLER_BORE + 0.05, along(195.5), along(240), at(idler)),
    bored(39.5, along(440), along(530), at(differential)),
    bored(43.5, along(440), along(476), at(differential)),
    ...JOINT_SCREWS.map((screw) => bored(3.6, along(538), JOINT + 1, screw)),
  ));
}

/** Around the differential, down to the right drive shaft. */
function nose(grown: number): Solid {
  function circle(radius: number): Circle {
    return around(differential, radius);
  }
  return union(
    wrapped([circle(66 + grown)], JOINT, along(606), { edges: [0, 4] }),
    wrapped([circle(52)], along(600), along(790), { grown: [6 + grown, grown - 1], edges: [0, 5] }),
    wrapped([circle(40)], along(780), along(923), { grown: [2 + grown, grown - 4], edges: [0, 1.5] }),
  );
}

/** Towards the engine: it holds the other ends of the shafts, and goes around the clutch. */
export function clutchCasing(): Solid {
  const back = along(592);
  const bell = [around(primary, BELL)];
  const rollers = [around(primary, 27), around(secondary, 34)];
  const outside = union(
    wrapped(JOINT_CIRCLES, JOINT, along(574), { grown: [EDGE, EDGE], edges: [0, 2] }),
    wrapped(JOINT_CIRCLES, along(570), back, { grown: [2, -6], edges: [0, 5] }),
    wrapped(bell, along(578), MOUTH, { grown: [0, WALL], edges: [7, 0] }),
    wrapped(bell, along(772), MOUTH, { grown: [6, 6], edges: [2, 1] }),
    nose(WALL),
    ...JOINT_SCREWS.map(({ y, z }) => wrapped([{ y, z, radius: 8.5 }], JOINT, along(574), { edges: [0, 1.5] })),
    ...MOUTH_SCREWS.map(({ y, z }) => wrapped([{ y, z, radius: 11 }], along(762), MOUTH, { edges: [3, 0] })),
    ...spread(bell, WALL - 1, 16).map((point) => rib(point, [along(600), along(774)], [0, 2.5])),
    ...spread([around(differential, 52)], WALL, 8).map((point) => rib(point, [along(604), along(800)], [9, 2])),
  );
  const clutch = wrapped(bell, back, MOUTH + 1, { grown: [-WALL, 0], edges: [6, 0] })
    .subtract(nose(WALL))
    .subtract(union(...rollers.map((circle) => wrapped([circle], along(560), along(614), { edges: [0, 2] }))));
  return union(
    outside.subtract(union(clutch, wrapped([RING], along(540), along(575), { grown: [-1, -1] }), hollowOfNose())),
    wrapped([around(primary, 30)], along(528), along(580), { edges: [1, 0] }),
  ).subtract(clutchCasingBores());
}

function hollowOfNose(): Solid {
  function circle(radius: number): Circle {
    return around(differential, radius);
  }
  return union(
    wrapped([circle(56)], along(604), along(700), { grown: [0, -4] }),
    wrapped([circle(49.5)], along(604), along(785), { edges: [0, 5] }),
    wrapped([circle(31)], along(780), along(850)),
  );
}

function clutchCasingBores(): Solid {
  return union(
    bored(20.02, along(520), along(560), at(primary)),
    bored(16, along(550), along(588), at(primary)),
    bored(13.4, along(580), along(640), at(primary)),
    bored(facts.rollerBearingDiameter.value / 2 + 0.02, along(560), along(607), at(secondary)),
    bored(18, along(600), along(610.5), at(secondary)),
    bored(30, along(560), along(571), at(secondary)),
    bored(facts.largeBearingDiameter.value / 2 + 0.02, along(560), along(607.5), at(differential)),
    bored(facts.smallBearingDiameter.value / 2 + 0.02, along(840), along(879), at(differential)),
    bored(26.5, along(840), along(930), at(differential)),
    ...Object.values(RODS).map((rod) => bored(6.1, along(550), along(584), rod)),
    bored(IDLER_BORE + 0.05, along(550), along(584), at(idler)),
    ...JOINT_SCREWS.map((screw) => bored(4.2, JOINT - 5, along(600), screw)),
    ...JOINT_SCREWS.map((screw) => bored(7.5, along(574), along(620), screw)),
    ...MOUTH_SCREWS.map((screw) => bored(5.2, along(750), MOUTH + 5, screw)),
  );
}

/** The screws of the joint, put in from the side of the engine. */
export function jointScrews(): Solid {
  const screw = union(
    socketScrew(5.6).rotate([0, 0, -90]),
    cylinderX(3.5, along(540) - along(575.4), 0),
  );
  return union(...JOINT_SCREWS.map(({ y, z }) => screw.translate([along(575.4), y, z])));
}

/** Pressed from sheet steel, it closes the end where the fifth gear is. */
export function endCover(): Solid {
  function shell(grown: number, left: number): Solid {
    return hull(
      wrapped([around(primary, 51.5)], left, along(212), { grown: [grown, grown], edges: [7, 0] }),
      wrapped([around(secondary, 46.5)], left + 42, along(212), { grown: [grown, grown], edges: [7, 0] }),
      wrapped([{ ...RODS.fifth, radius: 16.5 }], left + 8, along(212), { grown: [grown, grown], edges: [5, 0] }),
    );
  }
  return shell(1.6, along(46)).subtract(shell(0, along(49))).subtract(cylinderX(200, along(204), along(230)));
}

/** Around the drive shafts and the primary shaft, they keep the oil in. */
export function seals(): Solid {
  function lip(outer: number, inner: number, from: number, to: number): Solid {
    const [heel, edge] = [from + (to - from) * 0.6, from + (to - from) * 0.4];
    return turnedX([
      [outer, from],
      [outer, to],
      [outer - 2, to],
      [inner + 2, heel],
      [inner, heel - 0.4],
      [inner, edge],
      [inner + 1.5, from],
    ]);
  }
  return union(
    lip(15.95, 12.55, along(566), along(582)),
    lip(26.45, 14, along(893), along(908)).translate([0, differential[1], differential[2]]),
  );
}
