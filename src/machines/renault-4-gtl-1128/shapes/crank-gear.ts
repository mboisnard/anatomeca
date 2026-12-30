import { rod } from '../../../modelling/connecting-rod.ts';
import { crankWeb } from '../../../modelling/crankshaft.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { hollowPin, ringedPiston, ringSet } from '../../../modelling/piston.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  drilled,
  hull,
  turnedX,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { CRANK_RADIUS, cylinderPosition, CYLINDERS, DECK } from '../layout.ts';
import { CHAIN_END, CHAIN_PLANE, FLYWHEEL, FLYWHEEL_END, LINER, MAINS } from '../stations.ts';

/** Outlines are read on photos, then tuned until each part has its declared weight: only `facts` is documented. */
const MAIN_RADIUS = facts.mainJournalDiameter.value / 2;
const PIN_RADIUS = facts.crankPinDiameter.value / 2;
const PISTON_PIN = facts.pistonPinDiameter.value;
const CROWN = facts.pistonPinToCrown.value;
const HALF_SPACING = facts.cylinderSpacing.value / 2;
/** Half of a main bearing, and half of what is left between the two cheeks of a throw. */
const [MAIN_HALF, THROW_HALF] = [14, 13.5];
const CHEEK = { throwRadius: CRANK_RADIUS, nose: 28, hub: 31, counterweight: { radius: 55, halfWidth: 44 } };
/** Where the seal rubs, between the last bearing and the flywheel. */
export const SEAL = { shaft: 40, outer: 50, from: FLYWHEEL_END - 9 };
/** The nose that carries the sprocket: a photo shows it hollow, with a thread inside. */
export const NOSE = { radius: 15, end: -222 };

/** Which way the throw of a cylinder points when cylinder 1 fires. */
function throwSide(cylinder: number): 1 | -1 {
  return Math.abs(cylinderPosition(cylinder)) > 2 * HALF_SPACING ? 1 : -1;
}

export function crankshaft(): Solid {
  const mains = MAINS.map((x) => cylinderX(MAIN_RADIUS, x - MAIN_HALF - 1, x + MAIN_HALF + 1));
  const throws = CYLINDERS.map((cylinder) => {
    const [x, side] = [cylinderPosition(cylinder), throwSide(cylinder)];
    const pin = cylinderX(PIN_RADIUS, x - THROW_HALF - 1, x + THROW_HALF + 1, { y: side * CRANK_RADIUS });
    return union(
      pin,
      crankWeb(CHEEK, [x - HALF_SPACING + MAIN_HALF, x - THROW_HALF], side),
      crankWeb(CHEEK, [x + THROW_HALF, x + HALF_SPACING - MAIN_HALF], side),
    );
  });
  const nose = union(
    cylinderX(NOSE.radius, NOSE.end + 2, CHAIN_END + 4),
    coneX([NOSE.radius - 1.5, NOSE.radius], NOSE.end, NOSE.end + 2),
    // The sprocket leans on this shoulder
    cylinderX(20, CHAIN_PLANE + 4, CHAIN_END + 4),
  );
  const flange = union(
    cylinderX(SEAL.shaft, FLYWHEEL_END - 6, FLYWHEEL[0]),
    cylinderX(SEAL.shaft, 2 * 2 * HALF_SPACING + MAIN_HALF, FLYWHEEL_END),
    // The flywheel is centred on it
    cylinderX(19, FLYWHEEL[0] - 1, FLYWHEEL[0] + 9),
  );
  return union(...mains, ...throws, nose, flange).subtract(union(
    cylinderX(7, NOSE.end - 1, NOSE.end + 26),
    cylinderX(9, FLYWHEEL[0] - 16, FLYWHEEL[0] + 10),
    ...CYLINDERS.map(oilHole),
  ));
}

/** From a main bearing to the journal of a rod. */
function oilHole(cylinder: number): Solid {
  const [x, side] = [cylinderPosition(cylinder), throwSide(cylinder)];
  return drilled([
    [x + HALF_SPACING, -side * (MAIN_RADIUS + 2), 0],
    [x, side * (CRANK_RADIUS + PIN_RADIUS + 2), 0],
  ], 2);
}

/** A rubber lip that keeps the oil in, pressed around the shaft at the end of the flywheel. */
export function crankshaftSeal(): Solid {
  const { shaft, outer, from } = SEAL;
  return turnedX([
    [shaft + 0.1, from + 2],
    [shaft + 4, from],
    [outer, from],
    [outer, FLYWHEEL_END],
    [shaft + 3, FLYWHEEL_END],
    [shaft + 3, from + 5],
    [shaft + 0.1, from + 4],
  ]);
}

/** Bolts of the flywheel, counted on a photo from the front. The clutch has six threads, two by two. */
const FLYWHEEL_BOLTS = 7;
const CLUTCH_THREADS = [40, 160, 280].flatMap((middle) => [middle - 15, middle + 15]);

export function flywheel(): Solid {
  const [from, to] = FLYWHEEL;
  const radius = facts.flywheelDiameter.value / 2;
  const { value: teeth } = facts.starterRingTeeth;
  // The tips of the teeth reach this radius
  const pitchRadius = radius / (1 + 2 / teeth);
  const root = radius - 5.6;
  const disc = turnedX([
    [19.1, from],
    [root - 4, from],
    [root - 4, from + 3],
    [root, from + 3],
    [root, to - 5],
    [root - 3, to - 2],
    [88, to - 2],
    [87, to],
    [55, to],
    [54, from + 11],
    [19.1, from + 11],
  ]);
  const ring = gear({ teeth, radius: pitchRadius }, from + 4, from + 14)
    .subtract(cylinderX(root - 0.1, from, to));
  const bolts = around(FLYWHEEL_BOLTS, 30).map(([y, z]) => (
    hexNut(8).rotate([0, 0, -90]).translate([from + 11, y, z])));
  const threads = CLUTCH_THREADS.map((degrees) => polar(99, degrees)).map(([y, z]) => (
    cylinderX(3.4, to - 14, to + 1, { y, z })));
  return union(disc.subtract(union(...threads)), finish('steel', ring), ...bolts);
}

/** From the top, clockwise for who looks at the flywheel. */
function polar(radius: number, degrees: number): readonly [y: number, z: number] {
  const angle = (degrees * Math.PI) / 180;
  return [radius * Math.cos(angle), -radius * Math.sin(angle)];
}

export function around(count: number, radius: number): (readonly [y: number, z: number])[] {
  return Array.from({ length: count }, (_, i) => polar(radius, (i * 360) / count));
}

export function connectingRod(): Solid {
  return rod({
    length: facts.rodLength.value,
    width: 24,
    bigEndDiameter: facts.bigEndDiameter.value,
    journalDiameter: facts.crankPinDiameter.value,
    pinDiameter: PISTON_PIN,
  });
}

const RINGS = [
  { top: CROWN - 6, height: 1.75 },
  { top: CROWN - 11.5, height: 2 },
  { top: CROWN - 17, height: 4 },
] as const;

export function piston(): Solid {
  return ringedPiston({
    diameter: facts.bore.value - 0.1,
    crown: CROWN,
    skirt: 27,
    pinDiameter: PISTON_PIN,
    rings: RINGS,
  });
}

export function pistonRings(): Solid {
  return ringSet(facts.bore.value, RINGS);
}

export function pistonPin(): Solid {
  return hollowPin(PISTON_PIN, 59);
}

/** Around its own axis: it stands on a ledge of the block, and its collar is level with the top of the block. */
export function cylinderLiner(): Solid {
  const [bore, outside] = [facts.bore.value / 2, facts.linerDiameter.value / 2];
  const { seat, foot, spigot, collar } = LINER;
  return turnedY([
    [bore + 1, foot],
    [spigot, foot],
    [spigot, seat],
    [outside, seat],
    [outside, seat + 6],
    [outside - 1.2, seat + 8],
    [outside - 1.2, collar],
    [outside, collar + 2],
    [outside, DECK],
    [bore, DECK],
    [bore, foot + 2],
  ]);
}

/** The bolts of a cap, on each side of the shaft. */
export const CAP_BOLT = 37.5;
/** The two outer caps are round at the bottom: the sump closes around them. */
export const END_CAP = { radius: 56, depth: 9 };

/** The five caps that hold the crankshaft under the block. */
export function mainBearingCaps(): Solid {
  const ends = [[CHAIN_END, CHAIN_END + END_CAP.depth], [SEAL.from, FLYWHEEL_END]] as const;
  const rounds = ends.map(([from, to]) => cylinderX(END_CAP.radius, from, to)
    .intersect(boxBetween([from, -100, -100], [to, 0, 100])));
  const caps = MAINS.map((x) => {
    // The outer ones leave room for the ends of the sump
    const [middle, half] = Math.abs(x) > 2 * HALF_SPACING ? [x - Math.sign(x) * 5, 8] : [x, 11];
    return hull(
      boxBetween([middle - half, -30, -48], [middle + half, 0, 48]),
      boxBetween([middle - half, -42, -46], [middle + half, -30, 46]),
      boxBetween([middle - half + 2, -48, -28], [middle + half - 2, -40, 28]),
    );
  });
  const bolts = MAINS.flatMap((x) => [-CAP_BOLT, CAP_BOLT].map((z) => (
    hexNut(8.5).rotate([180, 0, 0]).translate([x, -42, z]))));
  const body = union(...caps, ...rounds);
  return union(body, finish('steel', union(...bolts)))
    .subtract(union(
      cylinderX(MAIN_RADIUS + 0.2, CHAIN_END - 1, SEAL.from + 1),
      cylinderX(SEAL.outer, SEAL.from, FLYWHEEL_END + 1),
    ));
}
