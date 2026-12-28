import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { leanToBank } from '../../core/mechanisms/bank.ts';
import { followerLift, smoothLobes, startAngles } from '../../core/mechanisms/four-stroke.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing } from './facts.ts';

type ValveKind = 'inlet' | 'exhaust';

const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const CYLINDERS_PER_BANK = firing.points.length / 2;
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

const LOBES = smoothLobes({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
}, facts.valveLift.value);

/** How far the two valves of this kind are open, in millimetres. */
export function valveLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return followerLift(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}
