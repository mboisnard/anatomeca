import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { facing, inBank as leanedPoint } from '../../core/mechanisms/bank.ts';
import type { Vector } from '../../core/vector.ts';
import { facts, sharedJournals } from './facts.ts';

/**
 * Where the parts are, in millimetres. The origin is on the axis of the crankshaft, in the middle of the engine:
 * x goes from the belts to the gearbox, y up, z to cylinders 5 to 8, on the left of the car.
 */
export const BANKS = ['right', 'left'] as const;
export type Bank = (typeof BANKS)[number];

export const VALVE_KINDS = ['inlet', 'exhaust'] as const;
export type ValveKind = (typeof VALVE_KINDS)[number];

const JOURNALS = sharedJournals.points;
const HALF_WIDTH = facts.rodBearingWidth.value / 2;

/** Bank 1 is on the right, with cylinders 1 to 4 from the belts to the gearbox. Bank 2 is on the left, with 5 to 8. */
export const ROWS: Readonly<Record<Bank, readonly number[]>> = {
  right: JOURNALS.map(([right]) => right),
  left: JOURNALS.map(([, left]) => left),
};
export const CYLINDERS = [...ROWS.right, ...ROWS.left];

export function bankOf(cylinder: number): Bank {
  return ROWS.right.includes(cylinder) ? 'right' : 'left';
}

/** 1 for what goes towards the left of the car, -1 for its mirror image. */
export function sideOf(bank: Bank): 1 | -1 {
  return bank === 'left' ? 1 : -1;
}

/** How far a bank leans from the top, in radians. The crankshaft turns from the right one towards the left one. */
export function bankLean(bank: Bank): number {
  return (sideOf(bank) * toRadians(facts.bankAngle.value)) / 2;
}

/** The middle of a row of cylinders, along the engine. The right one is ahead, by the width of a rod. */
export function bankMiddle(bank: Bank): number {
  return sideOf(bank) * HALF_WIDTH;
}

/** The middle of each journal that two rods share, from the belts to the gearbox. */
export const journalPositions = JOURNALS.map((_, i) => (i - (JOURNALS.length - 1) / 2) * facts.cylinderSpacing.value);

/** Between the journals of the rods and at both ends, five bearings hold the crankshaft. */
export const BEARINGS = [-2, -1, 0, 1, 2].map((bay) => bay * facts.cylinderSpacing.value);

export function cylinderPosition(cylinder: number): number {
  const bank = bankOf(cylinder);
  return (journalPositions[ROWS[bank].indexOf(cylinder)] ?? NaN) + bankMiddle(bank);
}

/** Leans to its bank a point given as if the bank stood upright: along the engine, up, then towards its outside. */
export function inBank(bank: Bank, point: Vector): Vector {
  return leanedPoint(bankLean(bank), point);
}

/** The face of the block, then that of the head, from the axis of the crankshaft along the bank. */
export const deckHeight = facts.deckHeight.value;
export const headFace = deckHeight + facts.gasketThickness.value;
export const camshaftHeight = headFace + facts.camshaftHeight.value;

/** The exhaust valves are on the inner side of each bank, where the turbochargers are. The inlet valves are outside. */
const OUTWARDS = { inlet: 1, exhaust: -1 } as const;
const CAMSHAFT_OFFSET = {
  inlet: OUTWARDS.inlet * facts.inletCamshaftOffset.value,
  exhaust: OUTWARDS.exhaust * facts.exhaustCamshaftOffset.value,
};
const VALVE_LEAN = { inlet: toRadians(facts.inletValveLean.value), exhaust: toRadians(facts.exhaustValveLean.value) };

/** The axis of a camshaft on an upright bank. */
export function camshaftAxis(kind: ValveKind): readonly [up: number, out: number] {
  return [camshaftHeight, CAMSHAFT_OFFSET[kind]];
}

/** The axis of a camshaft in the engine. */
export function camshaft(kind: ValveKind, bank: Bank): Vector {
  return inBank(bank, [0, ...camshaftAxis(kind)]);
}

/** Which way a valve leans from its cylinder, in radians towards the outside of the engine. */
export function valveLean(kind: ValveKind): number {
  return OUTWARDS[kind] * VALVE_LEAN[kind];
}

/** 1 when the stem of a valve leans to the left of the car, -1 when it leans to the right. */
export function stemSide(kind: ValveKind, bank: Bank): 1 | -1 {
  return sideOf(bank) === OUTWARDS[kind] ? 1 : -1;
}

/** Where the stem of a valve points in the engine, from the top towards the left, in radians. */
function stemAngle(kind: ValveKind, bank: Bank): number {
  return bankLean(bank) + sideOf(bank) * valveLean(kind);
}

/**
 * A point beside a valve, on an upright bank: from the axis of its camshaft along the stem away from the cylinder,
 * then square to it, away from the middle of the bank.
 */
export function besideStem(kind: ValveKind, along: number, across: number): readonly [up: number, out: number] {
  const [up, out] = camshaftAxis(kind);
  const lean = VALVE_LEAN[kind];
  return [
    up + along * Math.cos(lean) - across * Math.sin(lean),
    out + OUTWARDS[kind] * (along * Math.sin(lean) + across * Math.cos(lean)),
  ];
}

/** A cylinder has two valves of each kind, one behind the other along the engine. */
export interface Valve {
  kind: ValveKind;
  cylinder: number;
  /** Towards the belts, or towards the gearbox. */
  end: -1 | 1;
}
const ENDS = [-1, 1] as const;

export function valvesOf(kind: ValveKind): Valve[] {
  return CYLINDERS.flatMap((cylinder) => ENDS.map((end) => ({ kind, cylinder, end })));
}

export function valvePosition({ cylinder, end }: Valve): number {
  return cylinderPosition(cylinder) + (end * facts.valvePairSpacing.value) / 2;
}

/** Leans along the stem of a valve what was drawn upright, with the outside of its bank at +z. */
export function alongStem(kind: ValveKind, bank: Bank, [x, up, out]: Vector, turned = 0): Placement {
  return facing(
    stemSide(kind, bank),
    stemAngle(kind, bank) + stemSide(kind, bank) * turned,
    inBank(bank, [x, up, out]),
  );
}

/** What stands on a bank, this far from the axis of its cylinders, leaning outwards by this angle in radians. */
export function onBank(bank: Bank, point: Vector, lean = 0): Placement {
  return facing(sideOf(bank), bankLean(bank) + sideOf(bank) * lean, inBank(bank, point));
}
