import { rod } from '../../../modelling/connecting-rod.ts';
import { crankWeb } from '../../../modelling/crankshaft.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { hollowPin, ringedPiston, ringSet } from '../../../modelling/piston.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  hull,
  turnedX,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { deckHeight, journalPositions } from '../layout.ts';

/**
 * Outlines are measured on the drawings of the workshop manual, p. B2 for the engine, p. B8 for the liner, p. B10 for
 * the crankshaft, p. B15 for the piston. They are then tuned until each part has its declared weight.
 */
const CRANK_RADIUS = facts.stroke.value / 2;
export const MAIN_RADIUS = facts.mainJournalDiameter.value / 2;
const ROD_JOURNAL_RADIUS = facts.rodJournalDiameter.value / 2;
const CROWN = facts.compressionHeight.value;
const SPACING = facts.boreSpacing.value;

/** The middle of the five bearings, and half the width of the three inner ones. */
const [INNER_BEARINGS, INNER_HALF] = [[-1, 0, 1].map((bay) => bay * SPACING), 12.5];
/** From the web of the outer journals, a wider bearing at each end. */
const OUTER_WEB = 20;
const BEARING_START = (3 / 2) * SPACING + facts.rodJournalWidth.value / 2 + OUTER_WEB;
export const BEARING_END = BEARING_START + facts.rearJournalWidth.value;
export const NOSE_END = -322;
export const NOSE_RADIUS = 17.5;
/** Radius of the bearing of a timing shaft in the block. */
export const TIMING_BEARING = 9.2;
const FLANGE_END = BEARING_END + 29;
export const FLANGE_RADIUS = 39;

/** All the counterweights stop short of the pistons. Those of the outer webs are thicker, and smaller. */
const OUTER_CHEEK = { throwRadius: CRANK_RADIUS, nose: 24, hub: 30, counterweight: { radius: 71, halfWidth: 35 } };
const INNER_CHEEK = { throwRadius: CRANK_RADIUS, nose: 24, hub: 30, counterweight: { radius: 80, halfWidth: 35 } };

/** Flat: the two journals of the middle are opposite to the two others, which point up here. */
export function crankshaft(): Solid {
  const inner = INNER_BEARINGS.map((x) => cylinderX(MAIN_RADIUS, x - INNER_HALF - 1, x + INNER_HALF + 1));
  const outer = [-1, 1].map((end) => (
    cylinderX(MAIN_RADIUS, end > 0 ? BEARING_START - 1 : -BEARING_END, end > 0 ? BEARING_END : -BEARING_START + 1)));
  const throws = journalPositions.map((x, i) => {
    const isOuter = i === 0 || i === journalPositions.length - 1;
    const half = facts.rodJournalWidth.value / 2;
    const webs = [-1, 1].map((end) => {
      const isEnd = isOuter && end === Math.sign(x);
      const far = isEnd ? half + OUTER_WEB : SPACING / 2 - INNER_HALF;
      const [from, to] = end > 0 ? [x + half, x + far] : [x - far, x - half];
      return crankWeb(isEnd ? OUTER_CHEEK : INNER_CHEEK, [from, to], isOuter ? 1 : -1);
    });
    const side = isOuter ? 1 : -1;
    return union(cylinderX(ROD_JOURNAL_RADIUS, x - half - 1, x + half + 1, { y: side * CRANK_RADIUS }), ...webs);
  });
  const flange = cylinderX(FLANGE_RADIUS, BEARING_END, FLANGE_END)
    .subtract(cylinderX(13, FLANGE_END - 24, FLANGE_END + 1));
  const nose = union(
    coneX([NOSE_RADIUS - 2, NOSE_RADIUS], NOSE_END, NOSE_END + 2),
    cylinderX(NOSE_RADIUS, NOSE_END + 2, -BEARING_END),
  );
  return union(...inner, ...outer, ...throws, flange, nose);
}

/** A dished disc, bolted to the end of the crankshaft, with the ring gear of the starter. */
export function flywheel(): Solid {
  const [from, radius] = [FLANGE_END + 0.2, facts.flywheelDiameter.value / 2];
  const disc = turnedX([
    [13, from],
    [58, from],
    [radius - 30, from + 19],
    [radius - 7, from + 19],
    [radius - 7, from + 31],
    [radius - 30, from + 31],
    [radius - 37, from + 27.5],
    [56, from + 9.5],
    [13, from + 9.5],
  ]);
  const ringGear = gear({ teeth: 131, radius: radius - 2 }, from + 19, from + 28)
    .subtract(cylinderX(radius - 8, from, from + 40));
  const bolts = Array.from({ length: 8 }, (_, i) => (
    cylinderX(7, from + 8, from + 15, { y: 29 }).rotate([(i / 8) * 360, 0, 0])));
  return union(disc, finish('steel', union(ringGear, ...bolts)));
}

export function connectingRod(): Solid {
  return rod({
    length: facts.rodLength.value,
    width: facts.rodWidth.value,
    bigEndDiameter: facts.rodBigEndBore.value,
    journalDiameter: facts.rodJournalDiameter.value,
    pinDiameter: facts.pistonPinDiameter.value,
  });
}

/** Around a piston and its liner, that are there eight times: they still look round. */
const SIDES = 40;
/** The heights of the grooves are published, p. B15. */
const RINGS = [
  { top: CROWN - 6.6, height: 1.04 },
  { top: CROWN - 11.5, height: 1.04 },
  { top: CROWN - 15.7, height: 3.01 },
] as const;

/** The crown is a shallow dish. The skirt is only there on the two sides that push on the liner. */
export function piston(): Solid {
  const dish = turnedY([[0, CROWN - 2.9], [30, CROWN - 2.9], [38, CROWN + 0.01], [38, CROWN + 1], [0, CROWN + 1]]);
  const sides = [-1, 1].map((side) => boxBetween([side * 36.5 - 8.5, -30, -34], [side * 36.5 + 8.5, 5, 34]));
  return ringedPiston({
    diameter: facts.pistonDiameter.value,
    crown: CROWN,
    skirt: 24,
    pinDiameter: facts.pistonPinDiameter.value,
    rings: RINGS,
    hollow: union(dish, ...sides),
    sides: SIDES,
  });
}

export function pistonRings(): Solid {
  return ringSet(facts.bore.value, RINGS, SIDES);
}

export function pistonPin(): Solid {
  return hollowPin(facts.pistonPinDiameter.value, facts.pistonPinLength.value);
}

/** Along the bank, from the axis of the crankshaft. */
export const LINER_FOOT = 84;

/** Slides into the block from above. It rests on its flange, and touches the coolant above its lower seat. */
export function cylinderLiner(): Solid {
  const seat = facts.linerSeatDiameter.value / 2;
  const flange = facts.linerRecessDiameter.value / 2;
  const shoulder = deckHeight - facts.linerRecessDepth.value;
  return turnedY([
    [facts.bore.value / 2, LINER_FOOT],
    [seat - 1.4, LINER_FOOT],
    [seat - 0.2, deckHeight - 62],
    [seat - 0.2, shoulder],
    [flange - 0.2, shoulder],
    [flange - 0.2, deckHeight],
    [facts.bore.value / 2, deckHeight],
  ], SIDES);
}

/** What holds the crankshaft under the block: a cap for each bearing, and its two studs. */
export function mainBearingCaps(): Solid {
  const bearings = [
    ...INNER_BEARINGS.map((x) => ({ x, half: INNER_HALF - 0.8 })),
    ...[-1, 1].map((end) => ({ x: (end * (BEARING_START + BEARING_END)) / 2, half: 16.5 })),
  ];
  return union(...bearings.map(({ x, half }) => {
    const cap = hull(
      boxBetween([x - half, -32, -CAP.half], [x + half, -0.2, CAP.half]),
      boxBetween([x - half, CAP.bottom, -30], [x + half, CAP.bottom + 1, 30]),
    );
    const recesses = [-1, 1].map((side) => boxBetween([x + side * half - 3, -57, -26], [x + side * half + 3, -42, 26]));
    const nuts = [-1, 1].flatMap((side) => [
      cylinderY(9, -44, -34, { x, z: side * CAP.stud }),
      cylinderY(5.5, -49, -34, { x, z: side * CAP.stud }),
    ]);
    const seats = [-1, 1].map((side) => cylinderY(11, CAP.bottom - 1, -34, { x, z: side * CAP.stud }));
    return cap.subtract(union(cylinderX(MAIN_RADIUS + 0.2, x - 30, x + 30), ...recesses, ...seats)).add(finish('steel', union(...nuts)));
  }));
}

/** Half the width of a cap, its lowest point, and its studs. */
export const CAP = { half: 55, bottom: -62, stud: 44 };
