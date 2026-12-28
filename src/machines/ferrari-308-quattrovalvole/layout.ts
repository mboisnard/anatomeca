import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import type { Vector } from '../../core/vector.ts';
import { facts, sharedJournals } from './facts.ts';

/**
 * Where the parts are, in millimetres. The origin is on the axis of the crankshaft, in the middle of the engine:
 * x goes from the belts to the flywheel, y up, z to cylinders 5 to 8, on the left of the car.
 */
export const BANKS = ['right', 'left'] as const;
export type Bank = (typeof BANKS)[number];

export const VALVE_KINDS = ['inlet', 'exhaust'] as const;
export type ValveKind = (typeof VALVE_KINDS)[number];

const JOURNALS = sharedJournals.points;
const [MIDDLE, HALF_WIDTH] = [(JOURNALS.length - 1) / 2, facts.rodWidth.value / 2];

/** From 1 to 4 on the right, from 5 to 8 on the left. Both rows start from the belts, the left one with its last. */
export const CYLINDERS = JOURNALS.flat().sort((a, b) => a - b);
export const ROWS: Readonly<Record<Bank, readonly number[]>> = {
  right: JOURNALS.map(([right]) => right),
  left: JOURNALS.map(([, left]) => left),
};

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

/** The middle of each journal that two rods share, from the belts to the flywheel. */
export const journalPositions = JOURNALS.map((_, i) => (i - MIDDLE) * facts.boreSpacing.value);

/** Its rod is beside that of the other bank: the right one is on the side of the belts. */
export function cylinderPosition(cylinder: number): number {
  const bank = bankOf(cylinder);
  return (journalPositions[ROWS[bank].indexOf(cylinder)] ?? NaN) + sideOf(bank) * HALF_WIDTH;
}

/** Leans to its bank a point given as if the bank stood upright, with z towards the outside of the engine. */
export function inBank(bank: Bank, [x, up, out]: Vector): Vector {
  const lean = Math.abs(bankLean(bank));
  return [
    x,
    up * Math.cos(lean) - out * Math.sin(lean),
    sideOf(bank) * (up * Math.sin(lean) + out * Math.cos(lean)),
  ];
}

/**
 * Where to put a part of the left bank that was drawn upright, from the middle of its row. The right bank has the same,
 * turned by half a turn: what faces the outside still does.
 */
export function bankPlacement(bank: Bank): Placement {
  const lean = Math.abs(bankLean(bank));
  return {
    position: [sideOf(bank) * HALF_WIDTH, 0, 0],
    rotation: bank === 'left'
      ? { axis: [1, 0, 0], angle: lean }
      : { axis: [0, Math.cos(lean / 2), -Math.sin(lean / 2)], angle: Math.PI },
  };
}

/** The face of the block, then that of the head, from the axis of the crankshaft along the bank. */
export const deckHeight = facts.deckHeight.value;
export const headFace = deckHeight + facts.gasketThickness.value;
export const camshaftHeight = headFace + facts.headHeight.value;

/** The axes of the valves cross that of their cylinder there, under the head. */
const APEX = headFace - facts.valveAxesDrop.value;

/** How far a valve leans from its cylinder, towards the outside of the engine, in radians. */
export function valveLean(kind: ValveKind): number {
  return kind === 'inlet' ? -toRadians(facts.inletValveLean.value) : toRadians(facts.exhaustValveLean.value);
}

/** Where the stem of a valve points in the engine, from the top towards the left, in radians. */
export function stemAngle(kind: ValveKind, bank: Bank): number {
  return bankLean(bank) + sideOf(bank) * valveLean(kind);
}

/** From where the axes cross to the camshaft, along the valve. */
function camshaftDistance(kind: ValveKind): number {
  return (camshaftHeight - APEX) / Math.cos(valveLean(kind));
}

/** A point on the axis of a valve, this far from the axis of its camshaft, on a bank that stands upright. */
export function onStem(kind: ValveKind, fromCamshaft: number): readonly [up: number, out: number] {
  const distance = camshaftDistance(kind) - fromCamshaft;
  return [APEX + distance * Math.cos(valveLean(kind)), distance * Math.sin(valveLean(kind))];
}

/** From the axis of the camshaft down to the tip of the stem of a closed valve, then to the foot of its springs. */
export const tipDepth = facts.camBaseDiameter.value / 2 + facts.tappetHeight.value;
export const springSeatDepth = tipDepth + facts.springRetainerDepth.value + facts.valveSpringLength.value;

/** The axis of a camshaft, in the engine. */
export function camshaft(kind: ValveKind, bank: Bank): Vector {
  const [up, out] = onStem(kind, 0);
  return inBank(bank, [sideOf(bank) * HALF_WIDTH, up, out]);
}

/** A cylinder has two valves of each kind, one behind the other along the engine. */
export interface Valve {
  kind: ValveKind;
  cylinder: number;
  /** Towards the belts, or towards the flywheel. */
  side: -1 | 1;
}
const SIDES = [-1, 1] as const;

export function valvesOf(kind: ValveKind): Valve[] {
  return CYLINDERS.flatMap((cylinder) => SIDES.map((side) => ({ kind, cylinder, side })));
}

/** A point on the axis of a valve, in the engine, this far from its camshaft. */
export function valvePoint({ kind, cylinder, side }: Valve, fromCamshaft: number): Vector {
  const [up, out] = onStem(kind, fromCamshaft);
  const x = cylinderPosition(cylinder) + (side * facts.valvePairSpacing.value) / 2;
  return inBank(bankOf(cylinder), [x, up, out]);
}

/** The end of the inlet camshaft of a bank, on the side of the flywheel, that turns its distributor. */
export function distributorFace(bank: Bank): number {
  return sideOf(bank) * HALF_WIDTH + facts.headHalfLength.value;
}

/** The electrodes, on the axis of the cylinder, and the turn that leans a plug drawn towards the left. */
export function sparkPlugPlacement(cylinder: number): Required<Pick<Placement, 'position' | 'rotation'>> {
  const bank = bankOf(cylinder);
  return {
    position: inBank(bank, [cylinderPosition(cylinder), headFace + facts.sparkPlugHeight.value, 0]),
    rotation: { axis: [1, 0, 0], angle: bankLean(bank) - Math.PI / 2 },
  };
}
