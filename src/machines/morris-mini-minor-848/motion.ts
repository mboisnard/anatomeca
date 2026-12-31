import type { Placement } from '../../core/machine.ts';
import { arcLift } from '../../core/mechanisms/cam.ts';
import {
  FOUR_STROKES,
  lobeLift as liftOf,
  peakAngles,
  startAngles,
  type Lobe,
} from '../../core/mechanisms/four-stroke.ts';
import { pushrodPose } from '../../core/mechanisms/pushrod.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing } from './facts.ts';
import { CAM_LIFT, CRANK_RADIUS, cylinderPosition, linkageOf, type ValveKind } from './layout.ts';

export const CYCLE = FOUR_STROKES;
const CRANK = { crankRadius: CRANK_RADIUS, rodLength: facts.rodLength.value };
const CAMSHAFT_RATIO = facts.crankshaftSprocketTeeth.value / facts.camshaftSprocketTeeth.value;
const IDLER_RATIO = facts.primaryGearTeeth.value / facts.idlerGearTeeth.value;
const INPUT_RATIO = facts.primaryGearTeeth.value / facts.inputGearTeeth.value;
const firingAngle = startAngles(firing.points);

/**
 * How far a cylinder is in its own cycle: 0 when it fires. The crankshaft turns from the top to the rear of the car:
 * clockwise for who looks at the chain. The gears say so. The idler gives the input shaft the direction of the
 * crankshaft, the gearbox keeps it, and the final drive reverses it: the car then goes forwards.
 */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** From the axis of the crankshaft to the pin of the piston, in millimetres. */
export function pistonPinHeight(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

export function connectingRod(cylinder: number, driveAngle: number): Placement {
  return rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), cylinderPosition(cylinder));
}

/** A chain turns both its sprockets the same way. */
export function camshaftAngle(driveAngle: number): number {
  return driveAngle * CAMSHAFT_RATIO;
}

/** The primary gear turns with the crankshaft, once the clutch holds it, and the idler turns against it. */
export function idlerAngle(driveAngle: number): number {
  return -driveAngle * IDLER_RATIO;
}

/** Of the shaft that enters the gearbox. */
export function inputShaftAngle(driveAngle: number): number {
  return driveAngle * INPUT_RATIO;
}

const peaks = peakAngles({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
});
/** The same for both kinds of valves. */
const liftAt = arcLift({
  baseRadius: facts.camBaseRadius.value,
  highest: CAM_LIFT,
  noseRadius: facts.camNose.value,
  flankRadius: facts.camFlank.value,
});

/** The tappet always touches its lobe: the clearance is at the other end, between the rocker and the valve. */
const LOBES: Readonly<Record<ValveKind, Lobe>> = {
  inlet: { peak: peaks.inlet, lift: liftAt, clearance: 0 },
  exhaust: { peak: peaks.exhaust, lift: liftAt, clearance: 0 },
};
const LINKAGE = linkageOf(facts.valveClearance.value);

/** How far a lobe has pushed its tappet, in millimetres. */
export function tappetTravel(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return liftOf(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}

/** What the tappet moves: the rod, the rocker, and the valve that it opens. */
export function valveTrain(kind: ValveKind, cylinder: number, driveAngle: number) {
  return pushrodPose(LINKAGE, tappetTravel(kind, cylinder, driveAngle));
}

/** Where the lobe of a cylinder points when cylinder 1 fires, from the top towards the rear of the car. */
export function lobeAngle(kind: ValveKind, cylinder: number): number {
  return -camshaftAngle(firingAngle(cylinder) + peaks[kind]);
}
