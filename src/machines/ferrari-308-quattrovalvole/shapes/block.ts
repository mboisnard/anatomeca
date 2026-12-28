import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  roundedBox,
  union,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import {
  bankLean,
  BANKS,
  cylinderPosition,
  deckHeight,
  headFace,
  journalPositions,
  ROWS,
  sideOf,
  type Bank,
} from '../layout.ts';
import { timingShaft } from '../timing-drive.ts';
import { BEARING_END, CAP, FLANGE_RADIUS, LINER_FOOT, MAIN_RADIUS, TIMING_BEARING } from './bottom-end.ts';
import { leanedSolid } from './leaned.ts';

/**
 * Outlines are measured on the sections of the workshop manual, p. B1 and B2, and drawn after its picture, p. B8: two
 * rows of cylinders on a narrow crankcase, with a floor between them.
 */
const SPACING = facts.boreSpacing.value;
const CELL = 5.5;
/** How far its soft skin may move to have fewer faces. What is milled stays exact. */
const SOFT = 1.5;
/** Along the engine: both ends are milled. */
export const BLOCK_END = BEARING_END + 1;
/** Under the crankshaft, where the housing is bolted. */
export const BLOCK_FOOT = -87;
/** The walls of the crankcase, and the edge that the housing is bolted to. */
const WALL = { outside: 106, inside: 92 };
const FOOT = { half: 130, height: 14 };
/** Half of the face that a head is bolted to, across the bank. */
export const DECK_HALF = 74;
const VALLEY = 172;
/** On both sides of each cylinder, and at both ends of the bank. */
export const STUDS = [-2, -1, 0, 1, 2].flatMap((bay) => [-40, 40].map((out) => ({ x: bay * SPACING, z: out })));

/** The distance to a skin drawn on an upright bank. */
function onBank(bank: Bank, skin: Skin): Skin {
  const [cosine, sine] = [Math.cos(bankLean(bank)), Math.sin(bankLean(bank))];
  const [side, middle] = [sideOf(bank), middleOf(bank)];
  return (x, y, z) => skin(x - middle, y * cosine + z * sine, side * (z * cosine - y * sine));
}

/** The middle of the four cylinders of a bank. */
function middleOf(bank: Bank): number {
  return ROWS[bank].reduce((sum, cylinder) => sum + cylinderPosition(cylinder), 0) / ROWS[bank].length;
}

/** What each bank adds to the crankcase: the walls around its cylinders, and the bosses of its studs. */
function bankSkins(bank: Bank): Skin[] {
  const ends = [-1, 1].map((end) => end * 2 * SPACING);
  return [
    boxSkin([0, deckHeight - 9, 0], [BLOCK_END + 8, 16, DECK_HALF], 5),
    boxSkin([0, 138, 0], [2 * SPACING + 18, 66, 56], 10),
    ...journalPositions.map((x) => barSkin([x, 96, 0], [x, 190, 0], 51)),
    ...ends.flatMap((x) => [-40, 40].map((out) => barSkin([x, 100, out], [x, deckHeight, out], 14))),
  ].map((skin) => onBank(bank, skin));
}

function ribs(): Skin[] {
  return [-2, -1, 0, 1, 2].flatMap((bay) => [-1, 1].map((side) => (
    boxSkin([bay * SPACING, -10, side * (WALL.outside + 1)], [3.5, 80, 8], 3))));
}

/** The feet of the two brackets that carry the engine, on the side of the exhausts. */
const BRACKETS = [[-36, -32], [36, -32], [0, 16]] as const;

export function block(): Solid {
  const rough = BLOCK_END + 5;
  const skin = blend(
    12,
    boxSkin([0, 4, 0], [rough, 96, WALL.outside], 14),
    boxSkin([0, BLOCK_FOOT + 6, 0], [rough, FOOT.height / 2 + 2, FOOT.half], 4),
    boxSkin([0, VALLEY - 30, 0], [rough, 30, 74], 8),
    ...BANKS.flatMap(bankSkins),
    ...ribs(),
    ...[-1, 1].flatMap((side) => BRACKETS.map(([x, y]) => barSkin([x, y, side * 80], [x, y, side * 122], 13))),
    // The oil runs along the engine under the valley, and comes out at the end of the flywheel
    barSkin([-rough, GALLERY.y, 0], [rough, GALLERY.y, 0], GALLERY.radius + 9),
  );
  const cast = union(...bays(), ...jackets(), valleyChamber());
  return lighter(casting(skin, [[-240, BLOCK_FOOT - 12, -235], [240, 225, 235]], CELL), SOFT)
    .subtract(milled())
    .subtract(cast)
    .add(union(...studs()));
}
/** Where the coolant comes in, at the end of the belts. */
export const COOLANT_INLET = { y: 148, radius: 17 };
/** Measured in the middle of the section. */
const GALLERY = { y: 122, radius: 7.5 };

/** The five walls that carry the crankshaft stand between the rods. */
function bays(): Solid[] {
  return journalPositions.map((x, i) => {
    const half = SPACING / 2 - 12.2;
    // The webs at both ends are thicker
    const [before, after] = [i === 0 ? half + 8 : half, i === journalPositions.length - 1 ? half + 8 : half];
    return union(
      roundedBox([x - before, BLOCK_FOOT - 20, -WALL.inside], [x + after, 86, WALL.inside], 12),
      ...BANKS.map((bank) => leanedSolid(bank, boxBetween([x - half, 0, -43], [x + half, LINER_FOOT + 3, 43]))),
    );
  });
}

/** The coolant touches the liners between their two seats, and passes to the head through the face of the block. */
function jackets(): Solid[] {
  return BANKS.flatMap((bank) => ROWS[bank].map((cylinder) => {
    const x = cylinderPosition(cylinder);
    const around = hull(...[-36, 36].map((out) => cylinderY(11, deckHeight - 56, deckHeight - 17, { x, z: out })))
      .add(cylinderY(47.5, deckHeight - 56, deckHeight - 17, { x }));
    const holes = coolantHoles(x, deckHeight - 20, deckHeight + 5);
    return leanedSolid(bank, union(around, ...holes));
  }));
}

/** Four slots around each cylinder. */
export function coolantHoles(x: number, from: number, to: number): Solid[] {
  const ends = [[13, 52], [22, 49]] as const;
  return [-1, 1].flatMap((along) => [-1, 1].map((side) => hull(...ends.map(([aside, out]) => (
    cylinderY(2.6, from, to, { x: x + along * aside, z: side * out }))))));
}

/** The coolant comes from the pump through the valley. */
function valleyChamber(): Solid {
  return roundedBox([-190, GALLERY.y + 22, -48], [190, VALLEY - 8, 48], 8);
}

function milled(): Solid {
  const [, shaftY] = timingShaft('left');
  return finish('steel', union(
    ...[-1, 1].map((end) => boxBetween(
      [end > 0 ? BLOCK_END : -300, -300, -300],
      [end > 0 ? 300 : -BLOCK_END, 400, 300],
    )),
    boxBetween([-300, -200, -300], [300, BLOCK_FOOT, 300]),
    cylinderX(MAIN_RADIUS + 0.2, -300, 300),
    cylinderX(FLANGE_RADIUS + 1, BEARING_END - 0.4, 300),
    // Room for the bearing caps
    ...[-2, -1, 0, 1, 2].map((bay) => (
      boxBetween([bay * SPACING - 34, -200, -CAP.half - 0.3], [bay * SPACING + 34, 0, CAP.half + 0.3]))),
    cylinderX(GALLERY.radius, -205, 205, { y: GALLERY.y }),
    // From the coolant pump to the valley
    cylinderX(COOLANT_INLET.radius, -300, -180, { y: COOLANT_INLET.y }),
    // The feet of the brackets are flat, and threaded
    ...[-1, 1].flatMap((side) => [
      boxBetween([-60, -60, side > 0 ? 121 : -200], [60, 40, side > 0 ? 200 : -121]),
      ...BRACKETS.map(([x, y]) => cylinderZ(5, side > 0 ? 108 : -130, side > 0 ? 130 : -108, { x, y })),
    ]),
    ...BANKS.map((bank) => cylinderX(TIMING_BEARING, -300, -190, { y: shaftY, z: timingShaft(bank)[2] })),
    ...BANKS.map((bank) => leanedSolid(bank, union(
      boxBetween([-300, deckHeight, -90], [300, 400, 90]),
      ...ROWS[bank].map((cylinder) => linerSeats(cylinderPosition(cylinder))),
    ))),
  ));
}

function linerSeats(x: number): Solid {
  return union(
    cylinderY(facts.linerSeatDiameter.value / 2, 60, deckHeight + 1, { x }),
    cylinderY(facts.linerRecessDiameter.value / 2, deckHeight - facts.linerRecessDepth.value, deckHeight + 1, { x }),
  );
}

/** Ten for each head. They go through it, up to its nuts. */
function studs(): Solid[] {
  return BANKS.map((bank) => finish('steel', leanedSolid(bank, union(...STUDS.map(({ x, z }) => (
    cylinderY(STUD_RADIUS, deckHeight - 25, headFace + NUT_SEAT + 14, { x: x + middleOf(bank), z })))))));
}
export const STUD_RADIUS = 5;
/** Above the face of the head. */
export const NUT_SEAT = 62;
