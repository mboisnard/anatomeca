import { toDegrees, toRadians } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  coneX,
  cylinderX,
  cylinderY,
  drilled,
  hull,
  lighter,
  plateX,
  turnedX,
  turnedY,
  union,
  type Point,
  type ProfilePoint,
  type SidePoint,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine } from '../../../modelling/tube.ts';
import { bankMiddle, type Bank } from '../layout.ts';
import { compressorNeck, SCROLL, SCROLL_PLANE, TURBO, turbochargerLean } from '../turbochargers.ts';
import { onSide } from './on-bank.ts';

/**
 * Outlines follow the section of p. 75 of the course and the figures of p. 70 and 74. A turbocharger is drawn along
 * its axis, with its manifold below and the outside of the engine at +z.
 */
const CELL = 6;
const SOFT = 1.3;
const WALL = 4;
/** Between a wheel and what surrounds it: more than in the real one, so that the eye sees it. */
const CLEARANCE = 0.6;
const { compressor, turbine, inlet, outlet, exit, foot } = TURBO;
/** Where the compressor ends and what carries the shaft begins, then where this ends and the turbine begins. */
const JOINTS = { compressor: compressor.to, turbine: turbine.from - 1 };

function inEngine(bank: Bank, solid: Solid): Solid {
  return onSide(bank, solid.rotate([toDegrees(turbochargerLean), 0, 0])
    .translate([0, AXIS.y, AXIS.z]));
}
const AXIS = { y: TURBO.axis.y, z: TURBO.axis.z };

/** Around the shaft, a round channel: where its middle runs, how wide it is. */
function ringSkin(x0: number, middle: number, radius: number): Skin {
  return (x, y, z) => Math.sqrt((Math.sqrt(y * y + z * z) - middle) ** 2 + (x - x0) ** 2) - radius;
}

/** Widens along the shaft, and moves away from its axis on the way. */
function flareSkin(
  [from, to]: readonly [number, number],
  [start, end]: readonly [number, number],
  aside: number,
): Skin {
  return (x, y, z) => {
    const share = Math.min(1, Math.max(0, (x - from) / (to - from)));
    const around = Math.sqrt(y * y + (z - aside * share) ** 2) - (start + (end - start) * share);
    return Math.max(around, from - x, x - to);
  };
}

/** Where the blades of the turbine run: the exhaust comes in all around and leaves along the shaft. */
const TURBINE_SHROUD = { start: 38, radius: turbine.radius };
const CHANNEL = 10.4;

/** Two channels side by side, each open on the blades all around. */
function turbineChannels(): Solid[] {
  const [front, rear] = TURBO.scrolls;
  const inner = turbine.radius - 1;
  function ring(x: number, throat: readonly ProfilePoint[]): Solid {
    const round = Array.from({ length: 12 }, (_, i): ProfilePoint => {
      const angle = (i / 12) * 2 * Math.PI;
      return [SCROLL.turbine + CHANNEL * Math.cos(angle), x + CHANNEL * Math.sin(angle)];
    });
    return union(turnedX(round), turnedX(throat));
  }
  return [
    ring(front, [[inner, 39], [inner, 45.5], [40, 45], [46, 40], [38, 30]]),
    ring(rear, [[inner, 47.5], [inner, 56.5], [38, 65], [46, 56], [40, 49]]),
  ];
}

/** From the foot up to each channel. A wall keeps them apart. */
function footWays(): Solid[] {
  const [front, rear] = TURBO.scrolls;
  return [[-14, front], [14, rear]].map(([aside = 0, x = 0]) => hull(
    cylinderY(FOOT_WAY, -foot.below - 5, -foot.below + 1, { x: foot.x + aside }),
    cylinderX(9, x - 6, x + 6, { y: -SCROLL.turbine }),
  ));
}
export const FOOT_WAY = 12;

function ringOf([inner, outer]: ProfilePoint, [from, to]: readonly [number, number]): Solid {
  return turnedX([[inner, from], [outer, from], [outer, to], [inner, to]]);
}

function turbineHousing(bank: Bank): Solid {
  const [front, rear] = TURBO.scrolls;
  const skin = blend(
    8,
    ringSkin(front, SCROLL.turbine - 1, CHANNEL + WALL),
    ringSkin(rear, SCROLL.turbine - 1, CHANNEL + WALL),
    flareSkin([rear, exit.x + 5], [38, exit.radius + WALL], exit.outwards),
    barSkin([foot.x, -30, 0], [foot.x, -foot.below, 0], 30),
  );
  const rough = lighter(casting(skin, [[8, -92, -78], [142, 74, 94]], CELL), SOFT);
  const flanges = union(
    cylinderY(foot.radius, -foot.below, -foot.below + 7, { x: foot.x }),
    cylinderX(exit.radius + 9, exit.x - 8, exit.x, { z: exit.outwards }),
    cylinderX(43, JOINTS.turbine + 0.05, JOINTS.turbine + 9),
  );
  const outside = finish('machined-aluminium', union(
    boxBetween([-20, -200, -200], [JOINTS.turbine + 0.05, 200, 200]),
    boxBetween([exit.x, -200, -200], [200, 200, 200]),
    boxBetween([-20, -200, -200], [200, -foot.below, 200]),
    // Room for the ring of each clamp
    ringOf([43.05, 60], [JOINTS.turbine, JOINTS.turbine + 4.8]),
    turnedY([
      [foot.radius + 0.05, -foot.below - 1],
      [foot.radius + 6.4, -foot.below - 1],
      [foot.radius + 6.4, -foot.below + 6.6],
      [foot.radius + 0.05, -foot.below + 6.6],
    ]).translate([foot.x, 0, 0]),
  ));
  return inEngine(bank, union(rough, flanges).subtract(outside).subtract(union(
    ...turbineChannels(),
    ...footWays(),
    cylinderX(turbine.radius + CLEARANCE, 0, turbine.to),
    hull(
      cylinderX(turbine.radius + CLEARANCE, turbine.to - 1, turbine.to),
      cylinderX(exit.radius, exit.x, exit.x + 5, { z: exit.outwards }),
    ),
  )));
}

export function rightTurbineHousing(): Solid {
  return turbineHousing('right');
}

export function leftTurbineHousing(): Solid {
  return turbineHousing('left');
}

/** Around the compressor, the channel that takes the air grows along the way of the blades, down to the outlet. */
const GROWTH = { start: 340, step: 20, least: 5, most: 14.5 };
function scrollDiscs(): { x: number; radius: number; degrees: number }[] {
  return Array.from({ length: GROWTH.start / GROWTH.step + 1 }, (_, i) => {
    const share = (i * GROWTH.step) / GROWTH.start;
    return {
      x: SCROLL_PLANE,
      radius: GROWTH.least + (GROWTH.most - GROWTH.least) * share,
      degrees: GROWTH.start - i * GROWTH.step,
    };
  });
}

function scrollChannel(): Solid {
  const discs = scrollDiscs().map(({ x, radius, degrees }) => (
    cylinderY(radius, -0.1, 0.1, { x, z: -SCROLL.compressor }).rotate([degrees, 0, 0])));
  return union(...discs.slice(1).map((disc, i) => hull(disc, discs[i] ?? disc)));
}

function scrollMiddle(degrees: number): Point {
  const angle = toRadians(degrees);
  return [SCROLL_PLANE, SCROLL.compressor * Math.sin(angle), -SCROLL.compressor * Math.cos(angle)];
}

/** The way from the end of this channel to the outlet, drawn around the shaft. */
function neckLine(): Point[] {
  // What `compressorNeck` gives stands in the engine: it goes back upright
  const [cosine, sine] = [Math.cos(turbochargerLean), Math.sin(turbochargerLean)];
  const back = compressorNeck('left').map(([x, y, z]): Point => {
    const [up, out] = [y - AXIS.y, z - AXIS.z];
    return [x - bankMiddle('left'), up * cosine + out * sine, out * cosine - up * sine];
  });
  return smoothLine([scrollMiddle(8), scrollMiddle(0), ...back], 14);
}

function compressorHousing(bank: Bank): Solid {
  const neck = neckLine();
  const [end = scrollMiddle(0)] = neck.toReversed();
  const scroll = scrollDiscs();
  const skin = blend(
    6,
    barSkin([inlet.x, 0, 0], [compressor.from, 0, 0], inlet.radius + WALL),
    ringSkin(SCROLL_PLANE + 7, 37, 11),
    ...scroll.slice(1).map(({ radius, degrees }, i) => (
      barSkin(scrollMiddle(scroll[i]?.degrees ?? degrees), scrollMiddle(degrees), radius + WALL))),
    ...neck.slice(1).map((to, i) => barSkin(neck[i] ?? to, to, NECK + WALL)),
  );
  const rough = lighter(casting(skin, [[outlet.x - 24, -92, -78], [-20, 74, 78]], CELL), SOFT);
  const [, outletY, outletZ] = end;
  const at = { y: outletY, z: outletZ };
  const flanges = union(
    cylinderX(inlet.radius + 9, inlet.x, inlet.x + 8),
    cylinderX(outlet.radius + 8, outlet.x, outlet.x + 8, at),
    cylinderX(58, JOINTS.compressor - 7, JOINTS.compressor),
  );
  const outside = finish('machined-aluminium', union(
    boxBetween([-300, -30, -200], [inlet.x, 200, 200]),
    boxBetween([-300, -200, -200], [outlet.x, 200, 200]),
    boxBetween([JOINTS.compressor, -200, -200], [100, 200, 200]),
  ));
  const diffuser = turnedX([
    [28, -33],
    [28, JOINTS.compressor + 1],
    [44, JOINTS.compressor + 1],
    [53, -32],
    [50, -44],
    [42, -44],
    [41, -33],
  ]);
  return inEngine(bank, union(rough, flanges).subtract(outside).subtract(union(
    scrollChannel(),
    drilled(neck, NECK),
    coneX([outlet.radius, NECK - 1], outlet.x - 1, outlet.x + 40, at),
    diffuser,
    turnedX(shroud(CLEARANCE)),
    cylinderX(inlet.radius, inlet.x - 1, compressor.from - 14),
    coneX([inlet.radius, INDUCER + CLEARANCE], compressor.from - 14.1, compressor.from),
  )));
}
const NECK = 16.5;
const INDUCER = 21;

/** The outline of the blades of the compressor, grown by what separates them from the housing. */
function shroud(grown: number): ProfilePoint[] {
  return [
    [0, compressor.from - grown],
    [INDUCER + grown, compressor.from - grown],
    [INDUCER + 0.8 + grown, compressor.from + 7],
    [INDUCER + 3 + grown, compressor.from + 13],
    [INDUCER + 6 + grown, compressor.from + 17],
    [compressor.radius + grown, compressor.from + 18.5 - grown],
    [compressor.radius + grown, compressor.to + grown],
    [0, compressor.to + grown],
  ];
}

export function rightCompressorHousing(): Solid {
  return compressorHousing('right');
}

export function leftCompressorHousing(): Solid {
  return compressorHousing('left');
}

/** Blades around a hub, all of one piece. They bend back from the way in which the wheel turns. */
interface Wheel {
  blades: number;
  /** How much they turn from one end to the other, in radians. */
  twist: number;
  from: number;
  to: number;
  thickness: number;
}

function blades({ blades: count, twist, from, to, thickness }: Wheel): Solid {
  const [root, tip] = [3, 34];
  const outline = Array.from({ length: count }, (_, i): SidePoint[] => {
    const [middle, half] = [(i / count) * 2 * Math.PI, thickness / 2];
    function at(distance: number, aside: number): SidePoint {
      const angle = middle + aside / distance;
      return [distance * Math.sin(angle), distance * Math.cos(angle)];
    }
    return [
      at(root, -Math.min(half, (root * Math.PI) / count)),
      at(tip, -half * 0.8),
      at(tip, half * 0.8),
      at(root, Math.min(half, (root * Math.PI) / count)),
    ];
  }).flat();
  return plateX(outline, from, to, twist);
}

/** Drawn around its axis. That of the left bank is the mirror image: both turn in opposite directions. */
function wheels(bank: Bank): Solid {
  const compressorHub = turnedX([
    [0, compressor.from - 8],
    [4, compressor.from - 7],
    [5.5, compressor.from - 1],
    [7, compressor.from + 5],
    [11, compressor.from + 13],
    [20, compressor.from + 19],
    [compressor.radius - 0.4, compressor.to - 2.6],
    [compressor.radius - 0.4, compressor.to - 0.8],
    [0, compressor.to - 0.8],
  ]);
  const compressorBlades = blades({
    blades: 11,
    twist: 0.9,
    from: compressor.from,
    to: compressor.to - 1,
    thickness: 1.4,
  }).intersect(turnedX(shroud(0)));
  const start = TURBINE_SHROUD.start;
  const turbineHub = turnedX([
    [0, turbine.from + 1],
    [turbine.radius - 1.5, turbine.from + 1],
    [turbine.radius, turbine.from + 3],
    [turbine.radius, start],
    [18, start + 3],
    [11, start + 10],
    [8.5, turbine.to],
    [7, turbine.to + 7],
    [0, turbine.to + 8],
  ]);
  const turbineBlades = blades({
    blades: 9,
    twist: -0.8,
    from: start - 1,
    to: turbine.to,
    thickness: 2,
  }).intersect(cylinderX(turbine.radius, start - 1, turbine.to));
  const turned = union(
    finish('machined-aluminium', union(compressorHub, compressorBlades)),
    union(turbineHub, turbineBlades),
    cylinderX(SHAFT, compressor.from - 13, turbine.from + 2, { sides: 16 }),
  );
  return bank === 'left' ? turned : turned.mirror([0, 0, 1]);
}
const SHAFT = 4;

export function rightTurbochargerWheels(): Solid {
  return wheels('right');
}

export function leftTurbochargerWheels(): Solid {
  return wheels('left');
}

/**
 * Oil and coolant go through what stands between both wheels. A ring clamps it to the turbine. Drawn along the shaft:
 * its two sides are alike.
 */
export function bearingHousing(): Solid {
  const [from, to] = [JOINTS.compressor + 0.05, JOINTS.turbine];
  const body = turnedX([
    [0, from],
    [58, from],
    [58, from + 6],
    [34, from + 9],
    [30, from + 16],
    [30, to - 9],
    [38, to - 5],
    [38, to],
    [0, to],
  ], 36);
  const boss = union(cylinderY(13, 20, 38, { x: -4, sides: 20 }), cylinderY(13, -38, -20, { x: -4, sides: 20 }));
  const oil = union(
    cylinderY(3, 0, 40, { x: -4 }),
    cylinderY(8, -40, 0, { x: -4 }),
    turnedX([[0, from + 10], [15, from + 10], [15, to - 12], [0, to - 12]], 16),
    // The coolant goes around, closer to the hot side
    turnedX([[18.5, to - 24], [25.5, to - 24], [25.5, to - 11], [18.5, to - 11]], 20),
  );
  const bearing = union(
    cylinderX(SHAFT + 3.4, from + 12, from + 19, { sides: 16 }),
    cylinderX(SHAFT + 3.4, to - 21, to - 14, { sides: 16 }),
  );
  const seats = union(
    cylinderX(15.2, from + 12, from + 19, { sides: 16 }),
    cylinderX(15.2, to - 21, to - 14, { sides: 16 }),
  );
  const clamp = turnedX(
    [[38.2, to - 6], [47, to - 6], [47, to + 4.5], [43.2, to + 4.5], [43.2, to + 0.03], [38.2, to + 0.03]],
  );
  const bolts = [30, 90, 150, 210, 270, 330].map((degrees) => (
    hexNut(5).rotate([0, 0, -90]).translate([from + 6, 52, 0]).rotate([degrees, 0, 0])));
  return union(body, boss)
    .subtract(oil)
    .add(seats)
    .add(finish('brass', bearing))
    .subtract(cylinderX(SHAFT + 0.3, -100, 100, { sides: 16 }))
    .add(finish('steel', union(clamp, ...bolts)));
}
