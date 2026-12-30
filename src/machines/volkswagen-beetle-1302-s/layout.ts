import { toRadians } from '../../core/angle.ts';
import type { Vector2 } from '../../core/mechanisms/belt.ts';
import type { PushrodLinkage } from '../../core/mechanisms/pushrod.ts';
import type { Vector } from '../../core/vector.ts';
import { facingCylinders, facts } from './facts.ts';

/**
 * The axis of the crankshaft is that of the machine. +x is the front of the car, with the flywheel, and +z its right
 * side.
 */
export type Bank = 'right' | 'left';
export type ValveKind = 'inlet' | 'exhaust';
export const BANKS: readonly Bank[] = ['right', 'left'];
export const VALVE_KINDS: readonly ValveKind[] = ['inlet', 'exhaust'];
/** The end of the engine that a cylinder is nearer to: the flywheel is at the front. */
type End = 'front' | 'rear';
export const ENDS: readonly End[] = ['front', 'rear'];

const [FRONT_PAIR] = facingCylinders.points;
const RIGHT_CYLINDERS: readonly number[] = facingCylinders.points.map(([right]) => right);
export const CYLINDERS = facingCylinders.points.flat();

export function bankOf(cylinder: number): Bank {
  return RIGHT_CYLINDERS.includes(cylinder) ? 'right' : 'left';
}

function endOf(cylinder: number): End {
  return FRONT_PAIR.some((front) => front === cylinder) ? 'front' : 'rear';
}

/** Towards the right or the left of the car: 1 or -1. */
export function sideOf(bank: Bank): number {
  return bank === 'right' ? 1 : -1;
}

/** From the top towards the side of the bank: the cylinders lie flat. */
export function bankLean(bank: Bank): number {
  return (sideOf(bank) * Math.PI) / 2;
}

function towards(end: End): number {
  return end === 'front' ? 1 : -1;
}

/** Along the machine: the left bank stands nearer to the flywheel. */
export function bankMiddle(bank: Bank): number {
  return -(sideOf(bank) * facts.bankOffset.value) / 2;
}

/** A point of the right bank, seen with its middle at x = 0, once in the engine. The left bank is the same, turned. */
export function inBank(bank: Bank, [x, y, z]: Vector): Vector {
  return [bankMiddle(bank) + sideOf(bank) * x, y, sideOf(bank) * z];
}

/** The end of its own bank where a cylinder is, once this bank is seen as the right one. */
export function localEnd(cylinder: number): number {
  return sideOf(bankOf(cylinder)) * towards(endOf(cylinder));
}

export function cylinderPosition(cylinder: number): number {
  return bankMiddle(bankOf(cylinder)) + (towards(endOf(cylinder)) * facts.cylinderSpacing.value) / 2;
}

/** From the middle of two neighbours. The inlet valves are next to each other, the exhaust valves at the ends. */
function valveOffset(kind: ValveKind, end: End): number {
  const offset = kind === 'inlet' ? -facts.inletValveOffset.value : facts.exhaustValveOffset.value;
  return towards(end) * (facts.cylinderSpacing.value / 2 + offset);
}

export function valvePosition(kind: ValveKind, cylinder: number): number {
  return bankMiddle(bankOf(cylinder)) + valveOffset(kind, endOf(cylinder));
}

/**
 * One lobe pushes a valve on each side. It stands halfway between the two, so each rocker spans half the offset of the
 * banks.
 */
export function lobePosition(kind: ValveKind, end: End): number {
  return valveOffset(kind, end);
}

export const CRANK_RADIUS = facts.stroke.value / 2;

/** How far from the crankshaft the piston stops, then the cylinder that ends against its head. */
export const CROWN_AT_THE_TOP = CRANK_RADIUS + facts.rodLength.value + facts.pistonPinToCrown.value;
export const CYLINDER_END = CROWN_AT_THE_TOP + facts.crownGap.value;

const TILT = toRadians(facts.valveTilt.value);
/** Where a stem points, from its head to its tip, then square to it and upwards. Outwards first, then up. */
export const STEM: Vector2 = [Math.cos(TILT), -Math.sin(TILT)];
const ACROSS: Vector2 = [Math.sin(TILT), Math.cos(TILT)];

/** The centre of the face of a closed valve, in the plane of the bank: outwards from the crankshaft, then up. */
export const VALVE_FACE: Vector2 = [CYLINDER_END + facts.chamberDepth.value, 0];

const LENGTHS = { inlet: facts.inletLength.value, exhaust: facts.exhaustLength.value };
const LIFTS = { inlet: facts.inletLift.value, exhaust: facts.exhaustLift.value };
const REACHES = { inlet: facts.inletCamReach.value, exhaust: facts.exhaustCamReach.value };

export function camLift(kind: ValveKind): number {
  return REACHES[kind] - facts.camBaseRadius.value;
}

/** When a valve is closed: the ball of its rod in the rocker, and the round end of its adjusting screw. */
const HEAD_HEIGHT = -facts.pushrodDrop.value;
const STEM_END = along(VALVE_FACE, STEM, facts.inletLength.value);

/**
 * The shaft on which the rockers of a bank turn. Their arms are square to what they push once they are halfway through
 * their travel, where they slide the least. The arm of the valve is the longer one, by the ratio.
 */
export const ROCKER_SHAFT = rockerShaft();

function rockerShaft(): Vector2 {
  const halfLift = (LIFTS.inlet + LIFTS.exhaust) / (2 * 2);
  const halfway = along(STEM_END, STEM, facts.screwTipRadius.value - halfLift);
  // Down from the stem by one arm, then down to the rod by the other
  const arm = (halfway[1] - HEAD_HEIGHT) / (facts.rockerRatio.value * ACROSS[1] + 1);
  return along(halfway, ACROSS, -facts.rockerRatio.value * arm);
}

/** All that a lobe pushes, in the plane of its bank. */
export function linkageOf(kind: ValveKind): PushrodLinkage {
  return {
    foot: [facts.tappetSeat.value, -facts.camshaftDrop.value],
    head: [ROCKER_SHAFT[0] - camLift(kind) / 2, HEAD_HEIGHT],
    pivot: ROCKER_SHAFT,
    tip: along(stemTip(kind), STEM, facts.screwTipRadius.value + facts.valveClearance.value),
    push: [1, 0],
    give: [-STEM[0], -STEM[1]],
    clearance: facts.valveClearance.value,
  };
}

/** The rod stands on the lobe, while its valve is on its cylinder: the rocker spans the distance. */
export function pushrodPosition(kind: ValveKind, cylinder: number): number {
  return lobePosition(kind, endOf(cylinder));
}

/** Where the tip of a stem is when its valve is closed. */
export function stemTip(kind: ValveKind): Vector2 {
  return along(VALVE_FACE, STEM, LENGTHS[kind]);
}

/** A point of the plane of a bank, outwards from the crankshaft then up, once in the engine. */
export function inPlane(bank: Bank, x: number, [outwards, up]: Vector2): Vector {
  return [x, up, sideOf(bank) * outwards];
}

/** How far what stood upright leans to point this way in the plane of its bank. */
export function leanTowards(bank: Bank, [outwards, up]: Vector2): number {
  return Math.atan2(sideOf(bank) * outwards, up);
}

function along([x, y]: Vector2, [dx, dy]: Vector2, distance: number): Vector2 {
  return [x + dx * distance, y + dy * distance];
}
