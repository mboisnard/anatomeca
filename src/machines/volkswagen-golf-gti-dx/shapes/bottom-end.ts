import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  toothedWheel,
  turnedX,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { cylinderPosition, CYLINDERS } from '../layout.ts';

/** Outlines are estimated, then tuned until each part has its declared weight: only `facts` is documented. */
const CRANK_RADIUS = facts.stroke.value / 2;
const MAIN_RADIUS = facts.mainJournalDiameter.value / 2;
const ROD_JOURNAL_RADIUS = facts.rodJournalDiameter.value / 2;
const PIN_RADIUS = facts.pistonPinDiameter.value / 2;
const PISTON_RADIUS = facts.pistonDiameter.value / 2;
const CROWN = facts.compressionHeight.value;
const SPACING = facts.boreSpacing.value;

const JOURNAL_HALF_WIDTH = 15;
const WEB = 14;
/** Where the flywheel is bolted. */
const CRANK_END = 2 * SPACING + 26;
const NOSE_END = -2 * SPACING - 72;

export function crankshaft(): Solid {
  const mains = [-2, -1, 0, 1, 2].map((bay) => (
    cylinderX(MAIN_RADIUS, bay * SPACING - JOURNAL_HALF_WIDTH - 1, bay * SPACING + JOURNAL_HALF_WIDTH + 1)));
  const throws = CYLINDERS.map((cylinder) => {
    const side = cylinder === 1 || cylinder === 4 ? 1 : -1;
    const x = cylinderPosition(cylinder);
    const pin = cylinderX(ROD_JOURNAL_RADIUS, x - 15, x + 15, { y: side * CRANK_RADIUS });
    return union(pin, web(x - 14 - WEB, side), web(x + 14, side));
  });
  const flange = cylinderX(41, 2 * SPACING + 12, CRANK_END);
  const nose = union(
    coneX([14, 15], NOSE_END, NOSE_END + 4),
    cylinderX(15, NOSE_END + 4, -2 * SPACING),
    cylinderX(22, -2 * SPACING - 22, -2 * SPACING),
  );
  return union(...mains, ...throws, flange, nose);
}

/** One cheek: a round nose around the rod journal, and the counterweight on the other side. */
function web(from: number, side: number): Solid {
  const to = from + WEB;
  const cheek = hull(
    cylinderX(29.5, from, to, { y: side * CRANK_RADIUS }),
    cylinderX(33, from, to),
  );
  const counterweight = cylinderX(62, from, to)
    .intersect(boxBetween([from, side > 0 ? -70 : 10, -56], [to, side > 0 ? -10 : 70, 56]));
  return union(cheek, counterweight);
}

export function flywheel(): Solid {
  const radius = facts.flywheelDiameter.value / 2;
  const disc = turnedX([
    [15, CRANK_END],
    [radius - 8, CRANK_END],
    [radius - 8, CRANK_END + 6],
    [radius - 4, CRANK_END + 6],
    [radius - 4, CRANK_END + 20],
    [96, CRANK_END + 20],
    [93, CRANK_END + 12],
    [52, CRANK_END + 12],
    [48, CRANK_END + 8],
    [15, CRANK_END + 8],
  ]);
  const ringGear = toothedWheel({ teeth: 129, radius, depth: 4 }, CRANK_END + 2, CRANK_END + 13)
    .subtract(cylinderX(radius - 9, CRANK_END, CRANK_END + 20));
  const bolts = around(6, 30).map(({ y, z }) => cylinderX(7, CRANK_END + 7, CRANK_END + 15, { y, z }));
  return union(disc, ringGear, ...bolts);
}

function around(count: number, radius: number): { y: number; z: number }[] {
  return Array.from({ length: count }, (_, i) => {
    const angle = (i / count) * 2 * Math.PI;
    return { y: radius * Math.cos(angle), z: radius * Math.sin(angle) };
  });
}

/** Upright, with the centre of the big end at the origin. */
export function connectingRod(): Solid {
  const length = facts.rodLength.value;
  const bigEnd = facts.rodBigEndBore.value / 2;
  const bosses = [-1, 1].map((side) => boxBetween([-9, -21, side * 31 - 6], [9, 19, side * 31 + 6]));
  const beam = hull(
    boxBetween([-7, 26, -14], [7, 28, 14]),
    boxBetween([-7, length - 14, -9], [7, length - 12, 9]),
  );
  const recess = hull(
    boxBetween([2, 36, -9.5], [9, 38, 9.5]),
    boxBetween([2, length - 24, -5.5], [9, length - 22, 5.5]),
  );
  const ends = [cylinderX(bigEnd + 4.5, -12.5, 12.5), cylinderX(14.5, -12.5, 12.5, { y: length })];
  const body = union(...ends, ...bosses, beam);
  const bolts = [-1, 1].map((side) => cylinderY(4.5, -27, 23, { z: side * 32 }));
  const split = boxBetween([-20, -0.4, -60], [20, 0.4, 60]);

  return union(body.subtract(union(recess, recess.mirror([1, 0, 0]), split)), ...bolts)
    .subtract(cylinderX(ROD_JOURNAL_RADIUS + 0.1, -20, 20))
    .subtract(cylinderX(PIN_RADIUS, -20, 20, { y: length }));
}

const RING_GROOVES = [
  { top: CROWN - 6, height: 1.6 },
  { top: CROWN - 11.5, height: 1.8 },
  { top: CROWN - 17, height: 4 },
] as const;
const GROOVE_DEPTH = 3.8;

const SKIRT_END = -29;
/** A bowl of the volume declared to the FIA, 11 cm³. */
const BOWL_RADIUS = 27;
const BOWL_DEPTH = 11_000 / (Math.PI * BOWL_RADIUS ** 2);

/** The pin is at the origin, the crown at the top. */
export function piston(): Solid {
  const outside = turnedY([
    [0, SKIRT_END],
    [PISTON_RADIUS, SKIRT_END],
    [PISTON_RADIUS, CROWN - 1],
    [PISTON_RADIUS - 1, CROWN],
    [0, CROWN],
  ]);
  const inside = turnedY([
    [0, SKIRT_END - 1],
    [PISTON_RADIUS - 4.5, SKIRT_END - 1],
    [PISTON_RADIUS - 7.5, 8],
    [PISTON_RADIUS - 13, CROWN - 14],
    [0, CROWN - 14],
  ]);
  const grooves = RING_GROOVES.map(({ top, height }) => (
    ring(PISTON_RADIUS + 1, PISTON_RADIUS - GROOVE_DEPTH, top - height, top)));
  const flats = [-1, 1].map((side) => (
    boxBetween([side * 48 - 11, SKIRT_END - 1, -24], [side * 48 + 11, 12, 24])));

  return union(outside.subtract(inside), pinBosses()).subtract(union(
    cylinderX(PIN_RADIUS, -60, 60),
    cylinderY(BOWL_RADIUS, CROWN - BOWL_DEPTH, CROWN + 1),
    ...grooves,
    ...flats,
  ));
}

/** What holds the pin inside the piston. */
function pinBosses(): Solid {
  const bosses = [-1, 1].flatMap((side) => [
    cylinderX(15, side * 25 - 11, side * 25 + 11),
    boxBetween([side * 24 - 8, 0, -15], [side * 24 + 8, CROWN - 10, 15]),
  ]);
  return union(...bosses).intersect(cylinderY(PISTON_RADIUS - 2, SKIRT_END, CROWN - 2));
}

function ring(outer: number, inner: number, from: number, to: number): Solid {
  return turnedY([[inner, from], [outer, from], [outer, to], [inner, to]]);
}

/** The three rings of one piston, their gaps 120° apart. */
export function pistonRings(): Solid {
  const bore = facts.bore.value / 2 - 0.1;
  return union(...RING_GROOVES.map(({ top, height }, i) => (
    ring(bore, bore - 3.4, top - height + 0.15, top - 0.15)
      .subtract(boxBetween([bore - 6, top - 9, -0.5], [bore + 2, top + 2, 0.5]))
      .rotate([0, i * 120 + 40, 0]))));
}

export function pistonPin(): Solid {
  const half = facts.pistonPinLength.value / 2;
  return cylinderX(PIN_RADIUS - 0.05, -half, half).subtract(cylinderX(6.5, -half - 1, half + 1));
}

/** The five caps that hold the crankshaft in the block. */
export function mainBearingCaps(): Solid {
  return union(...[-2, -1, 0, 1, 2].map((bay) => {
    const x = bay * SPACING;
    const cap = hull(
      boxBetween([x - 11, -26, -50], [x + 11, -1, 50]),
      boxBetween([x - 11, -44, -30], [x + 11, -40, 30]),
    );
    const bolts = [-1, 1].map((side) => cylinderY(8.5, -38, -20, { x, z: side * 40 }));
    return union(cap, ...bolts).subtract(cylinderX(MAIN_RADIUS + 0.2, x - 20, x + 20));
  }));
}

/** Drives the V-belt that turns the alternator and the coolant pump. */
export function crankshaftPulley(): Solid {
  const end = NOSE_END + 12;
  return union(
    turnedX([
      [15.2, end - 14],
      [30, end - 14],
      [34, end - 22],
      [64, end - 22],
      [66, end - 20],
      [54, end - 11],
      [66, end - 2],
      [64, end],
      [30, end],
      [15.2, end],
    ]),
    cylinderX(13, end - 24, end - 12),
    cylinderZ(1, -1, 1, { x: end - 6 }),
  );
}
