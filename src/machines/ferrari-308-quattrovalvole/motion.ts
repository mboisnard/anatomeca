import type { Placement } from '../../core/machine.ts';
import { leanToBank } from '../../core/mechanisms/bank.ts';
import { FOUR_STROKES, followerLift, smoothLobes, startAngles } from '../../core/mechanisms/four-stroke.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import type { Vector } from '../../core/vector.ts';
import { facts, firing } from './facts.ts';
import { bankLean, bankOf, cylinderPosition, ROWS, stemAngle, type Bank, type ValveKind } from './layout.ts';

export const CYCLE = FOUR_STROKES;
export const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const SHAFT_RATIO = facts.crankshaftGearTeeth.value / facts.timingGearTeeth.value;
const PULLEY_RATIO = facts.drivePulleyTeeth.value / facts.camshaftPulleyTeeth.value;
const firingAngle = startAngles(firing.points);

/** How far a cylinder is in its own cycle: 0 when it fires. Cylinder 1 fires when the drive angle is 0. */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** The two shafts that carry the belts. A gear of the crankshaft turns them, so they go the other way. */
export function timingShaftAngle(driveAngle: number): number {
  return -driveAngle * SHAFT_RATIO;
}

/** A belt keeps the direction: the camshafts turn against the crankshaft too, half as fast. */
export function camshaftAngle(driveAngle: number): number {
  return timingShaftAngle(driveAngle) * PULLEY_RATIO;
}

/** From the axis of the crankshaft to the pin of the piston, along the bank, in millimetres. */
export function pistonPinHeight(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

export function piston(cylinder: number, driveAngle: number): Placement {
  const position: Vector = [cylinderPosition(cylinder), pistonPinHeight(cylinder, driveAngle), 0];
  return leanToBank(bankLean(bankOf(cylinder)), { position });
}

export function connectingRod(cylinder: number, driveAngle: number): Placement {
  const upright = rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), cylinderPosition(cylinder));
  return leanToBank(bankLean(bankOf(cylinder)), upright);
}

export const LOBES = smoothLobes({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
}, facts.valveLift.value);

/** How far the two valves of this kind are open, in millimetres. */
export function valveLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return followerLift(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}

/** Where the lobes of a cylinder point on a camshaft drawn with its first ones up: those on the side of the belts. */
export function lobeAngle(cylinder: number): number {
  return camshaftAngle(firingAngle(firstOf(bankOf(cylinder))) - firingAngle(cylinder));
}

/** How far a camshaft has turned from there. At their peak, its lobes face the stem of their valves. */
export function camshaftTurn(kind: ValveKind, bank: Bank, driveAngle: number): number {
  const sincePeak = cylinderAngle(firstOf(bank), driveAngle) - LOBES[kind].peak;
  return stemAngle(kind, bank) + Math.PI + camshaftAngle(sincePeak);
}

function firstOf(bank: Bank): number {
  return ROWS[bank][0] ?? NaN;
}
