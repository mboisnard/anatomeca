import { toDegrees } from '../../../core/angle.ts';
import { boxBetween, cylinderX, hull, union, type Solid } from '../../../modelling/solid.ts';
import { intermediateShaft } from '../chain-drive.ts';
import { bankLean, BANKS, camshaftAxis, deckHeight, sideOf, VALVE_KINDS, type Bank } from '../layout.ts';

/**
 * The room of the chains, at the end of the gearbox. The block holds its lower half, each head and its cover the upper
 * one. Its outline is measured on the sections of p. 81 and on the figures of p. 20 and 32 of the course.
 */
export const CASE = { front: 197, rear: 240 };
/** Where the chains of a bank go through the face of the block, from the axis of its cylinders. */
export const SLOT = { inner: -136, outer: 62 };
/** Around the gears, then around the wheels of the camshafts. */
const GEAR_ROOM = 61;
const WHEEL_ROOM = 57.5;
export const CASE_WALL = 7;

/** Leans what is drawn upright, without the place of a bank along the engine: both halves of the case are level. */
function leaned(bank: Bank, solid: Solid): Solid {
  const left = solid.rotate([toDegrees(bankLean('left')), 0, 0]);
  return sideOf(bank) > 0 ? left : left.mirror([0, 0, 1]);
}

/** In the block: the empty room, or its walls once it is grown by their thickness. */
export function lowerRoom(from: number, to: number, grown = 0): Solid {
  const [, y, z] = intermediateShaft;
  const gears = cylinderX(GEAR_ROOM + grown, from, to, { y, z });
  const crankshaft = cylinderX(GEAR_ROOM + grown, from, to);
  return union(
    ...BANKS.map((bank) => hull(gears, leaned(bank, boxBetween(
      [from, deckHeight - 12, SLOT.inner - grown],
      [to, deckHeight, SLOT.outer + grown],
    )))),
    hull(gears, crankshaft),
    hull(crankshaft, boxBetween([from, -90, -GEAR_ROOM - grown], [to, -80, GEAR_ROOM + grown])),
  );
}

/** Above the face of the block, on an upright bank: as high as asked for. */
export function upperRoom([from, to]: readonly [number, number], foot: number, grown = 0): Solid {
  const wheels = VALVE_KINDS.map((kind) => {
    const [y, z] = camshaftAxis(kind);
    return cylinderX(WHEEL_ROOM + grown, from, to, { y, z });
  });
  return hull(boxBetween([from, foot, SLOT.inner - grown], [to, foot + 1, SLOT.outer + grown]), ...wheels);
}
