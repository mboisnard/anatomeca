import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { leanToBank } from '../../core/mechanisms/bank.ts';
import { startAngles } from '../../core/mechanisms/four-stroke.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing } from './facts.ts';

const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const CYLINDERS_PER_BANK = firing.points.length / 2;
const INTERMEDIATE_RATIO = facts.crankshaftGearTeeth.value / facts.intermediateGearTeeth.value;
const CHAIN_RATIO = facts.intermediateSprocketTeeth.value / facts.camshaftSprocketTeeth.value;
const OIL_PUMP_RATIO = facts.crankshaftOilPumpSprocketTeeth.value / facts.oilPumpSprocketTeeth.value;
const firingAngle = startAngles(firing.points);

/** How far a cylinder is in its own cycle: 0 when it fires. Cylinder 1 fires when the drive angle is 0. */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** How far a bank leans from the top, in radians. The crankshaft turns from cylinders 1 to 4 towards 5 to 8. */
export function bankLean(cylinder: number): number {
  const half = toRadians(facts.bankAngle.value) / 2;
  return cylinder <= CYLINDERS_PER_BANK ? -half : half;
}

/** From the axis of the crankshaft to the pin of the piston, along the bank, in millimetres. */
export function pistonPinHeight(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

/** In the plane where its rod swings, as the rod. */
export function piston(cylinder: number, driveAngle: number): Placement {
  return leanToBank(bankLean(cylinder), { position: [0, pistonPinHeight(cylinder, driveAngle), 0] });
}

export function connectingRod(cylinder: number, driveAngle: number): Placement {
  return leanToBank(bankLean(cylinder), rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), 0));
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
