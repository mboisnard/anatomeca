import type { Placement } from '../../core/machine.ts';
import { leanToBank } from '../../core/mechanisms/bank.ts';
import { startAngles } from '../../core/mechanisms/four-stroke.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing } from './facts.ts';
import { bankLean, bankOf, cylinderPosition, onBank } from './layout.ts';

/** The sprockets of the oil pump have 31 and 32 teeth: they are back in place after 32 turns. */
export const CYCLE = 2 * Math.PI * facts.oilPumpSprocketTeeth.value;
export const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const INTERMEDIATE_RATIO = facts.crankshaftGearTeeth.value / facts.intermediateGearTeeth.value;
const CHAIN_RATIO = facts.intermediateSprocketTeeth.value / facts.camshaftSprocketTeeth.value;
const OIL_PUMP_RATIO = facts.crankshaftOilPumpSprocketTeeth.value / facts.oilPumpSprocketTeeth.value;
const firingAngle = startAngles(firing.points);

/** How far a cylinder is in its own cycle: 0 when it fires. Cylinder 1 fires when the drive angle is 0. */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** From the axis of the crankshaft to the pin of the piston, along the bank, in millimetres. */
export function pistonPinHeight(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

/** The small pockets for the exhaust valves always face the other bank (p. 15 of the course). */
export function piston(cylinder: number, driveAngle: number): Placement {
  return onBank(bankOf(cylinder), [cylinderPosition(cylinder), pistonPinHeight(cylinder, driveAngle), 0]);
}

export function connectingRod(cylinder: number, driveAngle: number): Placement {
  const upright = rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), cylinderPosition(cylinder));
  return leanToBank(bankLean(bankOf(cylinder)), upright);
}

/** A gear of the crankshaft drives it, so it goes the other way. Its shaft also drives the coolant pump. */
export function intermediateGearAngle(driveAngle: number): number {
  return -driveAngle * INTERMEDIATE_RATIO;
}

/** A chain keeps the direction: all four camshafts turn against the crankshaft too, half as fast. */
export function camshaftAngle(driveAngle: number): number {
  return intermediateGearAngle(driveAngle) * CHAIN_RATIO;
}

/** At the other end of the engine. A chain alone: it goes the same way as the crankshaft. */
export function oilPumpAngle(driveAngle: number): number {
  return driveAngle * OIL_PUMP_RATIO;
}
