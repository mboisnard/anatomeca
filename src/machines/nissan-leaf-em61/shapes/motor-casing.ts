import { toRadians } from '../../../core/angle.ts';
import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  plateX,
  roundedBox,
  turnedX,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { at } from '../coils.ts';
import { CHANNEL, CHANNELS, INLET, OUTLET, PORTS, WALL } from '../coolant.ts';
import { facts } from '../facts.ts';
import { along } from '../section.ts';
import { RETAINER } from './bearings.ts';
import { RESOLVER_RADIUS } from './resolver.ts';
import { LEADS, LUG } from './windings.ts';

const [REAR, FRONT] = along.housing;
const OUTSIDE = facts.jacketDiameter.value / 2;
const STATOR = facts.statorDiameter.value / 2;
/** Of the joint with the reducer. */
export const FRONT_RIM = 138;
/** Of the rear cover on the housing, in degrees from the top, as the photo of its face shows them. */
const COVER_BOLTS = [4, 30, 63, 93, 147, 194, 243, 293] as const;
const COVER_BOLT_CIRCLE = 116;
/** Of the front plate on the housing. */
const PLATE_BOLTS = { count: 8, away: 112 } as const;

/** Turned around the shaft by an angle in degrees from the top. */
function turnedTo(degrees: number, solid: Solid): Solid {
  return solid.rotate([degrees, 0, 0]);
}

/** The aluminium jacket is pressed around the stator. The coolant goes round in its wall. */
export function housing(): Solid {
  const [plateSeat, inside] = [STATOR - 7, STATOR];
  const shell = turnedX([
    [inside, REAR],
    [OUTSIDE + 1, REAR],
    [OUTSIDE + 1, REAR + 12],
    [OUTSIDE, REAR + 14],
    [OUTSIDE, FRONT - 24],
    [FRONT_RIM, FRONT - 12],
    [FRONT_RIM, FRONT],
    [plateSeat, FRONT],
    [plateSeat, along.stator[1]],
    [inside, along.stator[1]],
  ]);
  const plugs = CHANNELS.flatMap((x) => PLUGS.map((angle) => turnedTo(angle, plugBoss(x))));
  const solid = union(shell, ...plugs, ...nipples().map(({ boss }) => boss), feet(), topDeck());
  return solid
    .subtract(cylinderX(inside, REAR - 1, along.stator[1]))
    .subtract(cylinderX(plateSeat, along.stator[1] - 1, FRONT + 1))
    .subtract(waterWays())
    .subtract(union(...nipples().map(({ hole }) => hole), ring(SEAL.away + 1.8, SEAL.away - 1.8, REAR - 1, REAR + 3.4)))
    .subtract(union(
      ...COVER_BOLTS.map((angle) => turnedTo(angle, cylinderX(3.4, REAR - 1, REAR + 22, { y: COVER_BOLT_CIRCLE }))),
      around(PLATE_BOLTS.count, cylinderX(4, FRONT - 24, FRONT + 1, { y: PLATE_BOLTS.away }), 22.5),
    ));
}

/** What the coolant fills in the wall of the jacket. */
export function waterWays(): Solid {
  const { inner, outer, half } = CHANNEL;
  const wall = turnedTo((WALL.from + WALL.to) / 2, wedge(WALL.to - WALL.from));
  const channels = CHANNELS.map((x) => ring(outer, inner, x - half, x + half).subtract(wall));
  const ports = PORTS.map(({ between: [from, to], angle }) => (
    ring(outer, inner, from + half - 1, to - half + 1).intersect(turnedTo(angle, wedge(16)))));
  return union(...channels, ...ports);
}

/** A slice of the jacket around the top, that takes this angle in degrees. */
function wedge(degrees: number): Solid {
  const half = 140 * Math.tan(toRadians(degrees / 2));
  return plateX([[0, 0], [-half, 140], [half, 140]], REAR, FRONT);
}

/** Angles of the round plugs that close the holes left by the casting, one per channel. */
const PLUGS = [112, -14] as const;

function plugBoss(x: number): Solid {
  const boss = cylinderY(17, OUTSIDE - 18, OUTSIDE + 5, { x });
  const recess = cylinderY(13.5, OUTSIDE + 1.5, OUTSIDE + 6, { x });
  return boss.subtract(recess);
}

/** Where the hoses go. The laboratory shows one near the cover, the other near the reducer. */
function nipples(): readonly { boss: Solid; hole: Solid }[] {
  return [INLET, OUTLET].map(({ x, angle }) => ({
    boss: turnedTo(angle, union(
      cylinderY(15, OUTSIDE - 6, OUTSIDE + 10, { x }),
      finish('polished-steel', cylinderY(9.5, OUTSIDE + 9, OUTSIDE + 44, { x })),
      finish('polished-steel', cylinderY(10.6, OUTSIDE + 36, OUTSIDE + 40, { x })),
    )),
    hole: turnedTo(angle, cylinderY(7.6, OUTSIDE - 12, OUTSIDE + 50, { x })),
  }));
}

/** On the photo, ears and bosses hold the motor in the car. Their exact shape is not documented. */
function feet(): Solid {
  const foot = hull(
    boxBetween([-62, -OUTSIDE - 16, -30], [-34, -OUTSIDE - 10, -8]),
    boxBetween([-70, -OUTSIDE + 12, -40], [-26, -OUTSIDE + 16, 2]),
  );
  return union(foot, foot.translate([100, 0, 0]));
}

function topDeck(): Solid {
  return union(boss(-58, 46), boss(66, 46), boss(-58, 8), bar(-58, 66, 46), bar(-58, 20, 8));

  function boss(x: number, z: number): Solid {
    return cylinderY(9, 90, OUTSIDE + 9, { x, z }).subtract(cylinderY(4.2, OUTSIDE - 3, OUTSIDE + 10, { x, z }));
  }

  function bar(from: number, to: number, z: number): Solid {
    return boxBetween([from, 90, z - 4], [to, OUTSIDE + 4, z + 4]);
  }
}

/** The front plate holds the bearing of the shaft. The reducer is bolted against it. */
export function frontPlate(): Solid {
  const [near, far] = along.frontBearing;
  const face = along.frontFace;
  const body = turnedX([
    [21, far],
    [36.05, far],
    [36.05, near],
    [58, near],
    [60, near + 2],
    [62, FRONT - 5],
    [STATOR - 7.1, FRONT - 5],
    [STATOR - 7.1, FRONT],
    [FRONT_RIM, FRONT],
    [FRONT_RIM, face],
    [104, face],
    [100, face - 19],
    [40, face - 21],
    [33, face - 3],
    [21, face - 3],
  ]);
  const ribs = around(8, boxBetween([face - 22, 30, -2.5], [face - 5, 102, 2.5]));
  const holes = union(
    around(RETAINER.screws.count, cylinderX(3, near - 1, near + 11, { y: RETAINER.screws.away }), 45),
    around(PLATE_BOLTS.count, cylinderX(4.2, FRONT - 1, face + 1, { y: PLATE_BOLTS.away }), 22.5),
    around(PLATE_BOLTS.count, cylinderX(8.4, face - 8, face + 1, { y: PLATE_BOLTS.away }), 22.5),
    ...BELL_BOLTS.map((angle) => turnedTo(angle, cylinderX(4, FRONT + 4, face + 1, { y: BELL_BOLT_CIRCLE }))),
  );
  const heads = around(PLATE_BOLTS.count, finish('steel', hexagonX(11, face - 8.5, face - 2)
    .translate([0, PLATE_BOLTS.away, 0])), 22.5);
  return union(union(body, ribs).subtract(holes), heads);
}

/** Of the reducer on the front plate, in degrees from the top, where its body leaves room for a head. */
export const BELL_BOLTS = [-30, 0, 55, 90, 120, 150, 180] as const;
export const BELL_BOLT_CIRCLE = 126;

/** Of the box where the cables of the inverter meet the three phases, turned with its middle at the top. */
const BOX = { half: 48, near: 104, far: 166, wall: 5 } as const;
const [, BOX_ANGLE] = LEADS;

/** It holds the other bearing and the resolver, and carries the box of the three phases. */
export function rearCover(): Solid {
  const end = along.rearCover;
  const [near, far] = along.rearBearing;
  const [, resolver] = along.resolver;
  const dish = turnedX([
    [RESOLVER_RADIUS + 0.05, end],
    [48, end],
    [52, end + 5],
    [96, end + 9],
    [108, end + 20],
    [110, REAR - 12],
    [OUTSIDE + 1, REAR - 11],
    [OUTSIDE + 1, REAR],
    [98, REAR],
    [98, end + 23],
    [90, end + 16],
    [46, end + 13],
    [44, far - 2],
    [42, far],
    [31.05, far],
    [31.05, near],
    [24, near],
    [24, resolver + 1],
    [29.5, resolver + 1],
    [29.5, resolver],
    [RESOLVER_RADIUS + 0.05, resolver],
  ]);
  const { half, near: low, far: high, wall } = BOX;
  const outer = roundedBox([end + 2, low - 24, -half], [REAR, high, half], 6);
  const inner = roundedBox([end - 1, low - 30, -half + wall], [REAR - wall, high - wall, half - wall], 4);
  const box = turnedTo(BOX_ANGLE, outer);
  const mouth = turnedTo(BOX_ANGLE, inner.subtract(cylinderX(100, end, end + 18)));
  const inside = turnedX([[47, end + 13], [90, end + 16], [98, end + 23], [98, REAR + 1], [47, REAR + 1]]);
  const heads = COVER_BOLTS.map((angle) => turnedTo(angle, union(
    cylinderX(8, REAR - 14, REAR - 11, { y: COVER_BOLT_CIRCLE }),
    finish('steel', hexagonX(10, REAR - 21, REAR - 13).translate([0, COVER_BOLT_CIRCLE, 0])),
  )));
  return union(dish, box)
    .subtract(mouth)
    .subtract(inside)
    .subtract(turnedTo(BOX_ANGLE, cableHole()))
    .add(union(...heads));
}

/** Through the wall of the box above the housing, where the cable of the inverter comes in. */
function cableHole(): Solid {
  return hull(...[-1, 1].map((side) => cylinderX(11, REAR - 8, REAR + 8, { y: LUG.radius + 3, z: side * 20 })));
}

/** The lid of that box, and the plug where the cable of the inverter comes in: the cable itself is left out. */
export function terminalLid(): Solid {
  const end = along.rearCover + 2;
  const { half, near, far } = BOX;
  const plate = roundedBox([end - 4, near - 10, -half], [end, far, half], 6);
  const screws = [[-half + 7, near - 3], [half - 7, near - 3], [-half + 7, far - 7], [half - 7, far - 7], [0, far - 7]]
    .map(([z = 0, y = 0]) => finish('steel', hexagonX(7, end - 8, end - 3.5).translate([0, y, z])));
  const rubber = finish('rubber', hull(...[-1, 1].map((side) => (
    cylinderX(10.9, REAR - 6, REAR + 9, { y: LUG.radius + 3, z: side * 20 })))));
  return turnedTo(BOX_ANGLE, union(plate, ...screws, rubber));
}

/** Closes the end of the cover, behind the resolver. */
export function resolverCap(): Solid {
  const end = along.rearCover;
  const screws = around(3, finish('steel', hexagonX(7, end - 8, end - 3.5).translate([0, 41.5, 0])), 60);
  return union(cylinderX(47, end - 4, end), cylinderX(RESOLVER_RADIUS, end - 1, end + 5), screws);
}

const SEAL = { away: 105, thickness: 1.65 } as const;

/** A rubber ring in the face of the housing keeps the water out. */
export function coverSeal(): Solid {
  const points = Array.from({ length: 49 }, (_, i) => at(REAR + SEAL.thickness, SEAL.away, toRadians(i * 7.5)));
  return tube(points, { radius: SEAL.thickness, steps: 96, sides: 8 });
}
