import { finish } from '../../../modelling/finish.ts';
import { blend, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  union,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { intermediateShaft } from '../chain-drive.ts';
import { facts } from '../facts.ts';
import { bankMiddle, BANKS, cylinderPosition, deckHeight, journalPositions, ROWS, type Bank } from '../layout.ts';
import { BEARING_HALF, BEARINGS, CAP, COUNTERWEIGHT, crossBolts, MAIN_RADIUS, SHELL } from './bottom-end.ts';
import { CASE, CASE_WALL, lowerRoom } from './chain-case.ts';
import { coolantHoles, HEAD, HEAD_BOLTS } from './head.ts';
import { onBank, skinOnBank } from './on-bank.ts';
import { SHAFT_RADIUS } from './timing.ts';

/**
 * Outlines are measured on the section of p. 15 of the course, and drawn after its pictures, p. 8, 10 and 11: two rows
 * of cylinders on a deep crankcase, whose walls go down on both sides of the crankshaft.
 */
const SPACING = facts.cylinderSpacing.value;
const CELL = 5.5;
/** How far its soft skin may move to have fewer faces. What is milled stays exact. */
const SOFT = 2;
/** Both ends around the crankshaft, and the foot that the sump is bolted to. */
export const BLOCK = { front: -198, rear: 197, foot: -81 };
const WALL = { outside: 108, inside: 91 };
export const FOOT = { half: 144, height: 12 };
const DECK_HALF = 87;
/** The top of what closes the V between the banks, under the turbochargers. */
export const VALLEY = { top: 247, half: 74, front: -208 };
/** Beside the crankcase, at the front: the room of the oil pump, open at the bottom. */
export const PUMP_ROOM = { from: BLOCK.front, to: -96, inner: 100, outer: 210, top: -6 };

function bankSkins(bank: Bank): Skin[] {
  const [middle, half] = [(HEAD.front + HEAD.wall) / 2, (HEAD.wall - HEAD.front) / 2];
  return [
    boxSkin([middle, deckHeight - 10, 0], [half + 6, 15, DECK_HALF], 5),
    boxSkin([middle, 150, 0], [half - 2, 68, 60], 10),
  ].map((skin) => skinOnBank(bank, skin));
}

/** Along the walls, in line with each bearing. */
function ribs(): Skin[] {
  return BEARINGS.flatMap((x) => [-1, 1].map((side) => (
    boxSkin([x, -25, side * (WALL.outside + 10)], [5, 58, 22], 4))));
}

function rough(): Solid {
  const { front, rear, foot } = BLOCK;
  const [middle, half] = [(front + rear) / 2, (rear - front) / 2 + 5];
  const room = PUMP_ROOM;
  const skin = blend(
    10,
    boxSkin([middle, 6, 0], [half, 90, WALL.outside], 12),
    boxSkin([middle, foot + 5, 0], [half, FOOT.height - 4, FOOT.half], 4),
    boxSkin([(VALLEY.front + rear) / 2, 172, 0], [(rear - VALLEY.front) / 2 + 5, 75, VALLEY.half], 8),
    boxSkin(
      [(room.from + room.to) / 2 + 2, (room.top + foot) / 2, (room.inner + room.outer) / 2],
      [(room.to - room.from) / 2 + 10, (room.top - foot) / 2 + 10, (room.outer - room.inner) / 2 + 9],
      8,
    ),
    ...BANKS.flatMap(bankSkins),
    ...ribs(),
  );
  return lighter(casting(skin, [[-236, foot - 10, -238], [212, 256, 238]], CELL), SOFT);
}

/** What the engine hangs from, on both sides. */
function mounts(): Solid {
  return union(...[-1, 1].flatMap((side) => [-46, 46].map((x) => {
    const at = { x, y: 6 };
    const [from, to] = side > 0 ? [WALL.inside + 6, 130] : [-130, -WALL.inside - 6];
    return cylinderZ(12, from, to, at).subtract(cylinderZ(6, side > 0 ? 104 : -140, side > 0 ? 140 : -104, at));
  })));
}

/** The five walls that carry the crankshaft stand between the rods. */
function bays(): Solid[] {
  const room = COUNTERWEIGHT + 2.5;
  return journalPositions.map((x) => {
    const half = SPACING / 2 - BEARING_HALF + 0.6;
    return union(
      cylinderX(room, x - half, x + half),
      boxBetween([x - half, BLOCK.foot - 20, -WALL.inside], [x + half, 30, WALL.inside]),
      // Where the rods swing under the V
      boxBetween([x - half, 0, -30], [x + half, 92, 30]),
      ...BANKS.map((bank) => onBank(bank, boxBetween(
        [x - bankMiddle(bank) - half, 0, -40],
        [x - bankMiddle(bank) + half, 86, 40],
      ))),
    );
  });
}

/** The coolant goes around the upper half of the cylinders. */
function jackets(): Solid[] {
  return BANKS.flatMap((bank) => ROWS[bank].map((cylinder) => {
    const x = cylinderPosition(cylinder) - bankMiddle(bank);
    const sides = [-1, 1].map((side) => hull(...[-28, 28].map((along) => (
      cylinderY(
        6,
        deckHeight - 74,
        deckHeight - 16,
        { x: x + along, z: side * 57 },
      ))), cylinderY(6, deckHeight - 74, deckHeight - 16, { x, z: side * 58 })));
    return onBank(bank, union(...sides, ...coolantHoles(x, deckHeight - 24, deckHeight + 5))
      .subtract(cylinderY(47.5, 0, 400, { x })));
  }));
}

function milled(): Solid {
  const { front, rear, foot } = BLOCK;
  const [, shaftY, shaftZ] = intermediateShaft;
  const shaft = { y: shaftY, z: shaftZ };
  return finish('machined-aluminium', union(
    // The V and the right bank stand ahead of what surrounds the crankshaft
    boxBetween([-400, -300, -300], [front, 62, 300]),
    boxBetween([-400, 0, -VALLEY.half + 6], [VALLEY.front, 400, VALLEY.half - 6]),
    boxBetween([-400, -300, -300], [400, foot, 300]),
    boxBetween([-400, VALLEY.top, -300], [rear - 8, 400, 300]),
    cylinderX(MAIN_RADIUS + SHELL.thickness + 0.3, -300, 300),
    ...BEARINGS.map((x) => (
      boxBetween([x - 14, -200, -CAP.half - 0.3], [x + 14, 0, CAP.half + 0.3]))),
    cylinderX(SHAFT_RADIUS + 0.3, -300, 300, shaft),
    cylinderX(35, -300, front + 5, shaft),
    ...BANKS.map((bank) => onBank(bank, union(
      boxBetween([-300, deckHeight, -DECK_HALF - 20], [300, 500, DECK_HALF + 20]),
      boxBetween([-400, 60, -DECK_HALF - 20], [HEAD.front, 500, DECK_HALF + 20]),
      ...HEAD_BOLTS.map((at) => cylinderY(5.6, deckHeight - 46, 400, at)),
    ))),
  ));
}

/** The pistons slide on a thin layer of iron, sprayed on the aluminium. */
function bores(): Solid {
  return finish('steel', union(...BANKS.map((bank) => onBank(bank, union(...ROWS[bank].map((cylinder) => (
    cylinderY(facts.bore.value / 2, 60, deckHeight + 1, { x: cylinderPosition(cylinder) - bankMiddle(bank) }))))))));
}

export function block(): Solid {
  const { front, rear } = BLOCK;
  const room = PUMP_ROOM;
  // Its walls start inside the block, so that both are one piece
  const case_ = lowerRoom(rear - 8, CASE.rear, CASE_WALL);
  const cast = union(
    ...bays(),
    ...jackets(),
    // The oil comes back from the V, and its breather passes there
    hull(
      boxBetween([-186, 130, -46], [180, 131, 46]),
      boxBetween([-186, VALLEY.top - 13, -61], [180, VALLEY.top - 12, 61]),
    ),
    boxBetween([room.from - 20, -200, room.inner], [room.to, room.top, room.outer]),
    lowerRoom(rear, CASE.rear + 1),
  );
  return union(rough().subtract(boxBetween([rear, -300, -300], [400, 400, 300])), case_)
    .subtract(milled())
    .subtract(cast)
    .subtract(cylinderX(CASE_BORE, front + 1, rear + 1))
    .subtract(bores())
    .add(mounts())
    .add(
      finish(
        'steel',
        union(...crossBolts((x, side) => (side > 0 && x < PUMP_ROOM.to ? PUMP_ROOM.inner : WALL.outside + 30))),
      ),
    );
}
/** Around the crankshaft, where its gear starts. */
const CASE_BORE = MAIN_RADIUS;
