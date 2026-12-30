import { toDegrees, toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { curveThrough } from '../../core/mechanisms/curve.ts';
import {
  FOUR_STROKES,
  lobeLift as liftOf,
  peakAngles,
  startAngles,
  type Lobe,
} from '../../core/mechanisms/four-stroke.ts';
import { pushrodPose } from '../../core/mechanisms/pushrod.ts';
import { rodPlacement, sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { facts, firing, lobeLift } from './facts.ts';
import { CRANK_RADIUS, cylinderPosition, linkageOf, TAPPET_LEAN, type ValveKind } from './layout.ts';

export const CYCLE = FOUR_STROKES;
export const CRANK = { crankRadius: CRANK_RADIUS, rodLength: facts.rodLength.value };
const CAMSHAFT_RATIO = facts.crankshaftSprocketTeeth.value / facts.camshaftSprocketTeeth.value;
const DISTRIBUTOR_RATIO = facts.camshaftGearTeeth.value / facts.distributorGearTeeth.value;
const firingAngle = startAngles(firing.points);

/**
 * How far a cylinder is in its own cycle: 0 when it fires. The crankshaft turns from the top to the right of the car:
 * clockwise for who looks at the chain.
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

/** Around its axis, from the flywheel towards the left of the car. The distributor turns clockwise, seen from above. */
export function distributorAngle(driveAngle: number): number {
  return -camshaftAngle(driveAngle) * DISTRIBUTOR_RATIO;
}

const FIRST_TOWER = -toRadians(facts.distributorFirstTower.value);

/** Where the arm inside the distributor points. */
export function rotorAngle(driveAngle: number): number {
  return FIRST_TOWER + distributorAngle(driveAngle);
}

/** Each tower of the cap is where the arm points when its cylinder fires. */
export function towerAngle(cylinder: number): number {
  return rotorAngle(firingAngle(cylinder));
}

const peaks = peakAngles({
  inletOpens: facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
});
const liftAt = curveThrough(lobeLift.points);

/** The tappet always touches its lobe: the clearance is at the other end, between the rocker and the valve. */
function lobeOf(kind: ValveKind): Lobe {
  return { peak: peaks[kind], lift: (fromPeak) => liftAt(toDegrees(fromPeak)), clearance: 0 };
}

export const LOBES: Readonly<Record<ValveKind, Lobe>> = { inlet: lobeOf('inlet'), exhaust: lobeOf('exhaust') };
const LINKAGES = {
  inlet: linkageOf(facts.inletClearance.value),
  exhaust: linkageOf(facts.exhaustClearance.value),
};

/** How far a lobe has pushed its tappet, in millimetres. */
export function tappetTravel(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return liftOf(LOBES[kind], cylinderAngle(cylinder, driveAngle));
}

/** What the tappet moves: the rod, the rocker, and the valve that it opens. */
export function valveTrain(kind: ValveKind, cylinder: number, driveAngle: number) {
  return pushrodPose(LINKAGES[kind], tappetTravel(kind, cylinder, driveAngle));
}

/** Where the lobe of a cylinder points when cylinder 1 fires, from the top towards the right of the car. */
export function lobeAngle(kind: ValveKind, cylinder: number): number {
  return -TAPPET_LEAN - camshaftAngle(firingAngle(cylinder) + peaks[kind]);
}
