import { toRadians } from '../../../core/angle.ts';
import { finish } from '../../../modelling/finish.ts';
import { blend } from '../../../modelling/skin.ts';
import { boxBetween, casting, cylinderX, cylinderY, turnedX, union, type Skin, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { innerSpline } from './splines.ts';

/** Forged forks, with their joint at the origin, their pin along y and their shaft towards +x. */
const HALF_PIN = facts.crossSpan.value / 2;
const HALF_WIDTH = facts.yokeWidth.value / 2;
/** The cups are pressed into the forks: a hair of room keeps the faces of the two solids apart. */
const CUP = facts.cupDiameter.value / 2 + 0.03;
// Two degrees more than the maker allows: the forks still have room at the largest bend
const BEND = facts.allowedBend.value + 2;

/** A flat bar whose edges are rounded. Its middle goes from one point of the xy plane to another. */
interface Bar {
  from: readonly [x: number, y: number];
  to: readonly [x: number, y: number];
  /** Half its thickness and half its width, at both ends. */
  half: readonly [from: readonly [number, number], to: readonly [number, number]];
  edge: number;
}

function barSkin({ from, to, half: [start, end], edge }: Bar): Skin {
  const [dx, dy] = [to[0] - from[0], to[1] - from[1]];
  const length = Math.sqrt(dx * dx + dy * dy);
  return (x, y, z) => {
    const [a, b] = [x - from[0], Math.abs(y) - from[1]];
    const along = (a * dx + b * dy) / length;
    const t = Math.min(1, Math.max(0, along / length));
    return roundedBox(
      Math.abs(along - length / 2) - length / 2,
      Math.abs((b * dx - a * dy) / length) - start[0] - t * (end[0] - start[0]),
      Math.abs(z) - start[1] - t * (end[1] - start[1]),
      edge,
    );
  };
}

interface Disc {
  radius: number;
  from: number;
  to: number;
  edge: number;
  /** How much flatter it is along z. */
  oval?: number;
}

/** A thick disc around the shaft, with rounded edges. */
function discSkin({ radius, from, to, edge, oval = 1 }: Disc): Skin {
  return (x, y, z) => roundedBox(
    Math.sqrt(y * y + z * z * oval) - radius,
    Math.abs(x - (from + to) / 2) - (to - from) / 2,
    -Infinity,
    edge,
  );
}

/** Distance to a box with rounded edges, from the distances to its three pairs of faces. */
function roundedBox(a: number, b: number, c: number, edge: number): number {
  const [p, q, r] = [Math.max(a + edge, 0), Math.max(b + edge, 0), Math.max(c + edge, 0)];
  return Math.sqrt(p * p + q * q + r * r) + Math.min(Math.max(a, b, c) + edge, 0) - edge;
}

/** How far from the shaft the bolts of the straps are. */
export const STRAP_BOLT = 33.6;

/** The round ear that holds a cup. */
function ear(x: number, y: number, z: number): number {
  return roundedBox(Math.sqrt(x * x + z * z) - 17.4, Math.abs(Math.abs(y) - 36.4) - 9, -Infinity, 2);
}

/**
 * What the other fork sweeps when the joint bends: it turns around the pin of this one.
 * @param reach how far it comes from the pin, and how wide it is
 * @param past the angle from the side to which its corner goes, in degrees
 */
function swept({ reach, width, past }: { reach: number; width: number; past: number }): Skin {
  const [sine, cosine] = [Math.sin(toRadians(past)), Math.cos(toRadians(past))];
  return (x, y, z) => {
    const side = Math.abs(z);
    return roundedBox(Math.sqrt(x * x + z * z) - reach, Math.abs(y) - width, x * cosine - side * sine, 3);
  };
}

function carved(skin: Skin, ...tools: readonly Skin[]): Skin {
  const softened = blend(3, (x, y, z) => -skin(x, y, z), blend(4, ...tools));
  return (x, y, z) => -softened(x, y, z);
}

/** The strapped fork is flat where the shaft forks are round: its straps and bolts come closer to the shaft. */
const STRAPPED_FORK = [
  swept({ reach: 48, width: 28, past: BEND }),
  swept({ reach: 43.5, width: 18, past: BEND + 31 }),
  swept({ reach: 41.5, width: 28, past: BEND + 16 }),
];

/** Bores the two ears, and cuts the grooves of the snap rings that keep the cups in. */
function boreEars(forged: Solid): Solid {
  const faces = union(
    boxBetween([-30, HALF_WIDTH, -30], [30, 60, 30]),
    boxBetween([-30, -60, -30], [30, -HALF_WIDTH, 30]),
  );
  const grooves = [1, -1].map((side) => (
    cylinderY(CUP + 1.15, side > 0 ? HALF_PIN : -HALF_PIN - 1.6, side > 0 ? HALF_PIN + 1.6 : -HALF_PIN)));
  return forged.subtract(finish('steel', union(faces, cylinderY(CUP, -60, 60), ...grooves)));
}

export function slipYoke(): Solid {
  const arm = barSkin({ from: [2, 36.5], to: [37, 27], half: [[7, 12], [7.5, 17]], edge: 4 });
  const web = discSkin({ radius: 31, from: 32, to: 50, edge: 5, oval: 1.6 });
  const neck = discSkin({ radius: 24, from: 41, to: 59, edge: 4 });
  const forged = casting(
    carved(blend(5, ear, arm, web, neck), ...STRAPPED_FORK),
    [[-19, -47, -34], [62, 47, 34]],
    1,
  );
  const [plug, end] = [facts.plugDistance.value, facts.slipYokeLength.value];
  const sleeve = finish('steel', turnedX([
    [0, 52],
    [23.5, 52],
    [22, 55],
    [22, end - 25],
    [20.8, end - 24],
    [20.8, end - 20],
    [21.4, end - 19.5],
    [21.4, end - 6],
    [19.4, end],
    [0, end],
  ]));
  const bore = finish('steel', union(innerSpline(plug - 2, end + 1), cylinderX(facts.splineDiameter.value / 2 + 0.6, plug - 14, plug)));
  const seal = finish('steel', cylinderX(facts.splineDiameter.value / 2 + 0.6, plug - 2, plug));
  return union(boreEars(union(forged, sleeve)).subtract(bore), seal);
}

export function tubeYoke(): Solid {
  const [weld, inside] = [facts.tubeYokeLength.value, facts.tubeDiameter.value / 2 - facts.tubeWall.value];
  const arm = barSkin({ from: [2, 36.5], to: [36, 28.5], half: [[7, 12], [5.5, 20]], edge: 4 });
  const drum = discSkin({ radius: 33.5, from: 23, to: 42, edge: 4 });
  const forged = casting(
    carved(blend(5, ear, arm, drum), ...STRAPPED_FORK),
    [[-19, -47, -36], [44, 47, 36]],
    1,
  );
  const collar = finish('steel', turnedX([
    [0, 36],
    [33, 36],
    [33, 39],
    [31.4, 41],
    [31.4, weld],
    [inside - 0.15, weld + 0.2],
    [inside - 0.15, weld + 13],
    [inside - 1.4, weld + 15],
    [0, weld + 15],
  ]));
  const hollow = turnedX([[0, 27], [9, 27], [16, 31], [21, 38], [23.5, weld + 16], [0, weld + 16]]);
  return boreEars(union(forged, collar)).subtract(hollow);
}

/** The four lugs that take the bolts of the straps. */
function boss(x: number, y: number, z: number): number {
  const [a, b] = [Math.abs(y) - 34.6, Math.abs(z) - facts.strapBoltSpacing.value / 2];
  return roundedBox(Math.sqrt(a * a + b * b) - 6.9, Math.abs(x - 7) - 13, -Infinity, 1.5);
}

/** The room for the cross, between the two ears. */
function valley(x: number, y: number): number {
  const down = Math.max(x - 14.6, 0);
  return Math.sqrt(down * down + y * y) - 22;
}

/** Half round: the cups lie in it, and two straps hold them. */
export function endYoke(): Solid {
  const [length, bore, hub] = [facts.endYokeLength.value, facts.endYokeBore.value, facts.endYokeHub.value / 2];
  const bolt = facts.strapBoltSpacing.value / 2;
  const pad = barSkin({ from: [-3, 36.9], to: [15, 36.9], half: [[9.6, 17], [9, 17]], edge: 2.5 });
  const arm = barSkin({ from: [8, 36], to: [46, 24], half: [[8, 21], [9, 21]], edge: 5 });
  const core = discSkin({ radius: 27, from: 37, to: 53, edge: 4 });
  const ringedFork = swept({ reach: 48.6, width: 19.5, past: BEND + 32 });
  const forged = casting(
    carved(blend(4, pad, boss, arm, core), valley, ringedFork),
    [[-12, -50, -32], [56, 50, 32]],
    1,
  );
  const face = finish('steel', boxBetween([-20, -60, -40], [0, 60, 40]));
  const seats = finish('steel', union(cylinderY(CUP, -HALF_PIN, HALF_PIN), cylinderY(9.5, -60, 60)));
  const threads = finish('steel', union(...[1, -1].flatMap((y) => [1, -1].map((z) => (
    cylinderX(3.25, -1, 15, { y: y * STRAP_BOLT, z: z * bolt }))))));
  const sleeve = finish('steel', cylinderX(hub, 50, length));
  const hole = length - bore;
  const mouth = finish('steel', turnedX([
    [0, hole - 12],
    [18.5, hole - 12],
    [18.5, hole + 3],
    [15, hole + 6],
    [0, hole + 6],
  ]));
  return union(forged, sleeve).subtract(union(face, seats, threads, mouth, finish('steel', shaftHole(hole, length + 1))));
}

function shaftHole(from: number, to: number): Solid {
  const [teeth, major] = [facts.endYokeSplines.value, facts.endYokeSplineDiameter.value / 2];
  return innerSpline(from, to, { teeth, major, depth: 1.2 });
}
