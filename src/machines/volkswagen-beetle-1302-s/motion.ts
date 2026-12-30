import type { Placement } from '../../core/machine.ts';
import { leanToBank } from '../../core/mechanisms/bank.ts';
import { arcLift } from '../../core/mechanisms/cam.ts';
import { FOUR_STROKES, lobeLift, peakAngles, startAngles, type Lobe } from '../../core/mechanisms/four-stroke.ts';
import { pushrodPose } from '../../core/mechanisms/pushrod.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing } from './facts.ts';
import {
  bankLean,
  bankOf,
  camLift,
  CRANK_RADIUS,
  cylinderPosition,
  linkageOf,
  type ValveKind,
} from './layout.ts';

export const CYCLE = FOUR_STROKES;
export const CRANK = { crankRadius: CRANK_RADIUS, rodLength: facts.rodLength.value };
const CAMSHAFT_RATIO = facts.crankshaftGearTeeth.value / facts.camshaftGearTeeth.value;
const firingAngle = startAngles(firing.points);

/**
 * How far a cylinder is in its own cycle: 0 when it fires. The crankshaft turns from the top to the right of the car:
 * clockwise for who looks at the fan belt, the usual way. No document found says it for this engine.
 */
export function cylinderAngle(cylinder: number, driveAngle: number): number {
  return driveAngle - firingAngle(cylinder);
}

/** From the axis of the crankshaft to the pin of the piston, in millimetres. */
export function pistonPinDistance(cylinder: number, driveAngle: number): number {
  return sliderHeight(CRANK, cylinderAngle(cylinder, driveAngle));
}

export function piston(cylinder: number, driveAngle: number): Placement {
  const height = pistonPinDistance(cylinder, driveAngle);
  return leanToBank(bankLean(bankOf(cylinder)), { position: [cylinderPosition(cylinder), height, 0] });
}

export function connectingRod(cylinder: number, driveAngle: number): Placement {
  const upright = rodPlacement(CRANK, cylinderAngle(cylinder, driveAngle), cylinderPosition(cylinder));
  return leanToBank(bankLean(bankOf(cylinder)), upright);
}

/** Two gears that touch: the camshaft turns against the crankshaft. */
export function camshaftAngle(driveAngle: number): number {
  return -driveAngle * CAMSHAFT_RATIO;
}

const peaks = peakAngles({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
});

function lobeOf(kind: ValveKind, noseRadius: number): Lobe {
  const lift = arcLift({
    baseRadius: facts.camBaseRadius.value,
    highest: camLift(kind),
    noseRadius,
    flankRadius: facts.camFlank.value,
  });
  // The tappet always touches its lobe: the clearance is at the other end, between the rocker and the valve
  return { peak: peaks[kind], lift, clearance: 0 };
}

export const LOBES: Readonly<Record<ValveKind, Lobe>> = {
  inlet: lobeOf('inlet', facts.inletCamNose.value),
  exhaust: lobeOf('exhaust', facts.exhaustCamNose.value),
};

const LINKAGES = { inlet: linkageOf('inlet'), exhaust: linkageOf('exhaust') };

/** How far a lobe has pushed its tappet, in millimetres. */
export function tappetTravel(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return lobeLift(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}

/** What the tappet moves: the rod, the rocker, and the valve that it opens. */
export function valveTrain(kind: ValveKind, cylinder: number, driveAngle: number) {
  return pushrodPose(LINKAGES[kind], tappetTravel(kind, cylinder, driveAngle));
}

/** Where the lobe of a cylinder points when cylinder 1 fires, from the top towards the right of the car. */
export function lobeAngle(kind: ValveKind, cylinder: number): number {
  const towardsTheTappet = bankLean(bankOf(cylinder));
  return towardsTheTappet - camshaftAngle(firingAngle(cylinder) + peaks[kind]);
}

/** The spiral gears turn the distributor half as fast as the crankshaft: one turn for the four sparks. */
export function distributorAngle(driveAngle: number): number {
  return -driveAngle / 2;
}

/** The fan and the generator share one shaft, which the belt turns the same way as the crankshaft. */
export function fanAngle(driveAngle: number): number {
  return driveAngle * facts.fanRatio.value;
}

/** How far the belt has moved, in millimetres. It never slips. */
export function beltTravel(driveAngle: number): number {
  return (fanAngle(driveAngle) * facts.generatorPulleyDiameter.value) / 2;
}
