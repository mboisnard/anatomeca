import type { Vector } from '../../../core/vector.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { ring } from '../../../modelling/round.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  hull,
  plateX,
  turnedX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { axes } from '../layout.ts';
import { along } from '../section.ts';
import { SEALS } from './bearings.ts';
import { BELL_BOLT_CIRCLE, BELL_BOLTS, FRONT_RIM } from './motor-casing.ts';
import { PARKING } from './parking.ts';

const { motor, intermediate, axle } = axes;
const { caseJoint: JOINT, frontFace: FACE } = along;
const WALL = 5;
/** The joint of both halves stands out around them. */
const LIP = 10;
const SCREW_LINE = 14;
/** The bearings of the two shafts are as wide across. */
const BEARING = facts.gearBearingDiameter.value / 2 + 0.05;
const AXLE_BEARING = facts.axleBearingDiameter.value / 2 + 0.05;
/** From the joint with the front plate to the room of the gears. */
const INNER_WALL = 152;
/** Where the room ends on the other side: around the ring gear, then around the two other shafts. */
const [SHALLOW, DEEP] = [212, 235];
const END = 260;

/** What the case goes around, as circles seen from the end of the shafts: height, depth and radius. */
type Circle = readonly [y: number, z: number, radius: number];

function on([, y, z]: Vector, radius: number): Circle {
  return [y, z, radius];
}

const GEARS: readonly Circle[] = [
  on(axle, 109),
  on(intermediate, 62),
  on(motor, 47),
  [PARKING.shaft.z - 14, PARKING.shaft.z, 13],
  [-72, PARKING.shaft.z, 17],
  [-82, -30, 16],
];

/** The tightest line around the circles, at a distance from them. */
function outline(circles: readonly Circle[], margin: number): SidePoint[] {
  const points = Array.from({ length: 120 }, (_, i): SidePoint => {
    const angle = (i / 120) * 2 * Math.PI;
    const [across, up] = [Math.sin(angle), Math.cos(angle)];
    const [y, z, radius] = circles.reduce((best, circle) => (reach(circle) > reach(best) ? circle : best));
    return [z + (radius + margin) * across, y + (radius + margin) * up];

    function reach([height, depth, size]: Circle): number {
      return height * up + depth * across + size;
    }
  });
  return points.toReversed();
}

/** Where the screws of the joint are: at equal distances along the lip. */
const SCREWS = 18;
const caseScrews: readonly { y: number; z: number }[] = spread(outline(GEARS, SCREW_LINE), SCREWS)
  .map(([z, y]) => ({ y, z }));

function spread(line: readonly SidePoint[], count: number): SidePoint[] {
  const sides = line.map((from, i) => ({ from, to: line[(i + 1) % line.length] ?? from }));
  const lengths = sides.map(({ from, to }) => Math.hypot(to[0] - from[0], to[1] - from[1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  return Array.from({ length: count }, (_, n) => {
    let left = ((n + 0.5) / count) * total;
    const side = lengths.findIndex((length) => {
      if (left <= length) return true;
      left -= length;
      return false;
    });
    const { from, to } = sides[side] ?? { from: [0, 0], to: [0, 0] };
    const share = left / (lengths[side] ?? 1);
    return [from[0] + (to[0] - from[0]) * share, from[1] + (to[1] - from[1]) * share];
  });
}

/** Around the joint, a flat lip with a round ear at each screw. */
function lip(from: number, to: number): Solid {
  return union(
    plateX(outline(GEARS, LIP), from, to),
    ...caseScrews.map((screw) => cylinderX(9, from, to, screw)),
  );
}

function screwHoles(from: number, to: number, radius: number): Solid {
  return union(...caseScrews.map((screw) => cylinderX(radius, from, to, screw)));
}

/** A cavity or a block with this line, its end a little smaller, as a casting that has to leave its mould. */
function drafted(circles: readonly Circle[], margin: number, [wide, narrow]: readonly [number, number]): Solid {
  const step = Math.sign(narrow - wide) * 8;
  const [near, far] = [wide, narrow - step].sort((a, b) => a - b);
  const [thin, end] = [narrow - step, narrow].sort((a, b) => a - b);
  return hull(
    plateX(outline(circles, margin), near ?? 0, far ?? 0),
    plateX(outline(circles, margin - 6), thin ?? 0, end ?? 0),
  );
}

function at([, y, z]: Vector): { y: number; z: number } {
  return { y, z };
}

/** The half that is bolted to the motor. The axle comes out beside the motor through its long neck. */
export function innerCase(): Solid {
  const [axleStart] = along.axleBearing;
  const [bearing, far] = along.pinionBearing;
  const [blind, blindEnd] = along.intermediateBearing;
  const neck = union(
    cylinderX(48, axleStart - 12, axleStart + 24, at(axle)),
    cylinderX(55, axleStart + 18, INNER_WALL + 4, at(axle)),
  );
  const outside = union(
    cylinderX(FRONT_RIM, FACE, FACE + 9),
    drafted(GEARS, WALL, [JOINT, INNER_WALL - WALL]),
    neck,
    lip(JOINT - 11, JOINT),
    cylinderY(12.9, 50, PARKING.shaft.seat - 0.01, PARKING.shaft),
    cylinderY(20, PARKING.shaft.seat - 8, PARKING.shaft.seat, PARKING.shaft)
      .intersect(boxBetween([0, 0, 0], [JOINT, 200, 200])),
  );
  const room = union(
    drafted(GEARS, 0, [JOINT + 1, INNER_WALL]),
    cylinderX(50, axleStart + 20, INNER_WALL + 4, at(axle)),
    turnedX([[0, FACE - 1], [103, FACE - 1], [97, FACE + 4], [0, FACE + 4]]),
  );
  const seats = union(
    cylinderX(BEARING + 6, INNER_WALL - 5, far, at(motor)),
    cylinderX(BEARING + 6, INNER_WALL - 5, blindEnd, at(intermediate)),
    cylinderX(PARKING.pivot.boss, INNER_WALL - 4, PARKING.pivot.from, PARKING.pivot),
    boxBetween([INNER_WALL - 4, ...PARKING.block.low], [PARKING.pivot.from, ...PARKING.block.high]),
  );
  const holes = union(
    cylinderX(BEARING, bearing, far + 1, at(motor)),
    cylinderX(SEALS.pinion.outside + 0.05, FACE - 1, bearing + 1, at(motor)),
    cylinderX(BEARING, blind, blindEnd + 1, at(intermediate)),
    cylinderX(AXLE_BEARING, axleStart, axleStart + 21, at(axle)),
    cylinderX(SEALS.axle.outside + 0.05, axleStart - 13, axleStart + 1, at(axle)),
    cylinderX(PARKING.pivot.radius + 0.05, INNER_WALL + 2, PARKING.pivot.from + 1, PARKING.pivot),
    screwHoles(JOINT - 12, JOINT + 1, 3.4),
    ...BELL_BOLTS.map((angle) => cylinderX(4.2, FACE - 1, FACE + 10, { y: BELL_BOLT_CIRCLE }).rotate([angle, 0, 0])),
    actuatorWay(),
  );
  const inside = seats.intersect(drafted(GEARS, WALL - 1, [JOINT, INNER_WALL - WALL]));
  return union(outside.subtract(room), inside).subtract(holes);
}

/** The outer half, with the seats of the three far bearings. */
export function outerCase(): Solid {
  const [bearing, bearingEnd] = along.farBearing;
  const smaller: readonly Circle[] = [on(intermediate, 62), on(motor, 43)];
  const outside = union(
    drafted(GEARS, WALL, [JOINT, SHALLOW + WALL]),
    drafted(smaller, WALL, [JOINT + 4, DEEP + WALL]),
    cylinderX(BEARING + 6, DEEP, END - 3, at(motor)),
    cylinderX(BEARING + 6, DEEP, END - 3, at(intermediate)),
    coneX([62, 50], SHALLOW, END + 4, at(axle)),
    lip(JOINT, JOINT + 11),
    ...ribs(),
  );
  const room = union(
    drafted(GEARS, 0, [JOINT - 1, SHALLOW]),
    drafted(smaller, 0, [JOINT, DEEP]),
    coneX([57, 38], SHALLOW - 1, along.farAxleBearing[0] + 0.5, at(axle)),
    cylinderX(BEARING - 5, DEEP - 1, bearing + 1, at(motor)),
    cylinderX(BEARING - 5, DEEP - 1, bearing + 1, at(intermediate)),
  );
  const seats = [motor, intermediate].map((shaft) => cylinderX(BEARING, bearing, bearingEnd, at(shaft)));
  const holes = union(
    ...seats,
    cylinderX(AXLE_BEARING, ...along.farAxleBearing, at(axle)),
    cylinderX(SEALS.farAxle.outside + 0.05, bearingEnd - 1, END + 5, at(axle)),
    cylinderX(BRUSH.window, bearingEnd - 1, END, at(intermediate)),
    ...brushScrews().map((screw) => cylinderX(2.4, END - 12, END, screw)),
    screwHoles(JOINT - 1, JOINT + 12, 4),
    actuatorWay(),
  );
  return outside.subtract(room).subtract(holes);
}

/** They stiffen the cover between its three bearings. */
function ribs(): Solid[] {
  return [rib(axle, intermediate, DEEP + 12), rib(intermediate, motor, DEEP + 14)];

  function rib(from: Vector, to: Vector, height: number): Solid {
    return hull(cylinderX(2.5, SHALLOW, height, at(from)), cylinderX(2.5, SHALLOW, height, at(to)));
  }
}

/** Where the shaft of the parking lock comes in from its motor, through the joint. */
function actuatorWay(): Solid {
  return cylinderY(PARKING.shaft.radius + 0.1, 20, 120, PARKING.shaft);
}

const BRUSH = { window: 20, plate: 34, away: 27 } as const;

function brushScrews(): { y: number; z: number }[] {
  return [0, 1, 2].map((i) => {
    const angle = ((i * 120 + 30) * Math.PI) / 180;
    const [, y, z] = intermediate;
    return { y: y + BRUSH.away * Math.cos(angle), z: z + BRUSH.away * Math.sin(angle) };
  });
}

/** A spring pushes a small brush against the end of the turning shaft, under a cover with three screws. */
export function groundBrush(): Solid {
  const face = END - 3;
  const shaft = along.farBearing[1] + 1;
  const seat = at(intermediate);
  return union(
    cylinderX(BRUSH.plate, face, face + 4, seat),
    finish('black-plastic', ring(9, 5.2, shaft + 1.2, face + 1).translate([0, seat.y, seat.z])),
    finish('copper', cylinderX(5, shaft, face + 1, seat)),
    ...brushScrews().map(({ y, z }) => finish('steel', hexagonX(7, face + 3.5, face + 8).translate([0, y, z]))),
  );
}

/** Those of the joint, and those that hold the reducer on the front plate of the motor. */
export function screws(): Solid {
  const joint = caseScrews.map(({ y, z }) => union(
    cylinderX(7.5, JOINT + 11, JOINT + 12.5),
    hexagonX(10, JOINT + 11, JOINT + 18),
    cylinderX(3.35, JOINT - 10, JOINT + 12),
  ).translate([0, y, z]));
  const bell = BELL_BOLTS.map((angle) => union(
    cylinderX(8.5, FACE + 9, FACE + 10.5),
    hexagonX(12, FACE + 9, FACE + 17),
    cylinderX(3.9, FACE - 12, FACE + 10),
  ).translate([0, BELL_BOLT_CIRCLE, 0]).rotate([angle, 0, 0]));
  return union(...joint, ...bell);
}
