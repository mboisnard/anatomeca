import { toRadians } from '../../core/angle.ts';
import { evenLift } from '../../core/mechanisms/cam.ts';
import {
  followerLift,
  FOUR_STROKES,
  lobeLift as liftOf,
  peakAngles,
  startAngles,
  type Lobe,
} from '../../core/mechanisms/four-stroke.ts';
import { sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { exhaustLift, facts, firing, inletLift } from './facts.ts';

export const VALVE_KINDS = ['inlet', 'exhaust'] as const;
export type ValveKind = (typeof VALVE_KINDS)[number];

export const CYCLE = FOUR_STROKES;

export const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const CAMSHAFT_RATIO = facts.crankshaftSprocketTeeth.value / facts.camshaftSprocketTeeth.value;
const INTERMEDIATE_RATIO = facts.crankshaftSprocketTeeth.value / facts.intermediateSprocketTeeth.value;
const firingAngle = startAngles(firing.points);

const peaks = peakAngles({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
});
export const LOBES: Readonly<Record<ValveKind, Lobe>> = {
  inlet: { peak: peaks.inlet, lift: evenLift(inletLift.points), clearance: facts.inletClearance.value },
  exhaust: { peak: peaks.exhaust, lift: evenLift(exhaustLift.points), clearance: facts.exhaustClearance.value },
};

/** How far a cylinder is in its own cycle: 0 when it fires. Cylinder 1 fires when the drive angle is 0. */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** From the axis of the crankshaft to the pin of the piston, in millimetres. */
export function pistonPinHeight(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

export function intermediateShaftAngle(driveAngle: number): number {
  return driveAngle * INTERMEDIATE_RATIO;
}

/** Where the rotor points, from the front towards the flywheel. It turns clockwise, seen from above. */
export function rotorAngle(driveAngle: number): number {
  return toRadians(facts.distributorFirstTerminal.value) - intermediateShaftAngle(driveAngle);
}

/** Each terminal of the distributor is where the rotor points when its cylinder fires. */
export function terminalAngle(cylinder: number): number {
  return rotorAngle(firingAngle(cylinder));
}

export function camshaftAngle(driveAngle: number): number {
  return driveAngle * CAMSHAFT_RATIO;
}

/** How far the V-belt has moved, in millimetres. It never slips, so what it drives follows. */
export function vBeltTravel(driveAngle: number): number {
  return (driveAngle * facts.crankshaftPulleyDiameter.value) / 2;
}

export function alternatorAngle(driveAngle: number): number {
  return (2 * vBeltTravel(driveAngle)) / facts.alternatorPulleyDiameter.value;
}

export function coolantPumpAngle(driveAngle: number): number {
  return (2 * vBeltTravel(driveAngle)) / facts.coolantPumpPulleyDiameter.value;
}

/** Where a lobe points when cylinder 1 fires, from the top towards the front. At its peak it points down. */
export function lobeAngle(kind: ValveKind, cylinder: number): number {
  return Math.PI + camshaftAngle(cylinderAngle(cylinder, 0) - LOBES[kind].peak);
}

/** What the lobe pushes, in millimetres. */
export function lobeLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return liftOf(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}

/** How far the valve is open. */
export function valveLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return followerLift(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}
