import { toDegrees, toRadians, wrapAngle } from '../../core/angle.ts';
import { curveThrough } from '../../core/mechanisms/curve.ts';
import { sliderHeight } from '../../core/mechanisms/slider-crank.ts';
import { exhaustLift, facts, firing, inletLift } from './facts.ts';

export const VALVE_KINDS = ['inlet', 'exhaust'] as const;
export type ValveKind = (typeof VALVE_KINDS)[number];

const TURN = 2 * Math.PI;
/** A four-stroke engine is back in place after two turns. */
export const CYCLE = 2 * TURN;

export const CRANK = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
const CAMSHAFT_RATIO = facts.crankshaftSprocketTeeth.value / facts.camshaftSprocketTeeth.value;
const INTERMEDIATE_RATIO = facts.crankshaftSprocketTeeth.value / facts.intermediateSprocketTeeth.value;
const FIRING_ANGLES = new Map(firing.points.map(([cylinder, degrees]) => [cylinder, toRadians(degrees)]));

/** A lobe peaks halfway between the opening and the closing of its valve. Angles start when the cylinder fires. */
const VALVES = {
  exhaust: {
    peak: (Math.PI - toRadians(facts.exhaustOpens.value) + TURN + toRadians(facts.exhaustCloses.value)) / 2,
    lift: curveThrough(exhaustLift.points),
    clearance: facts.exhaustClearance.value,
  },
  inlet: {
    peak: (TURN - toRadians(facts.inletOpens.value) + TURN + Math.PI + toRadians(facts.inletCloses.value)) / 2,
    lift: curveThrough(inletLift.points),
    clearance: facts.inletClearance.value,
  },
};

function firingAngle(cylinder: number): number {
  const angle = FIRING_ANGLES.get(cylinder);
  if (angle === undefined) throw new RangeError(`No cylinder ${cylinder}`);
  return angle;
}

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

/** Lift of a lobe by the angle of the camshaft, in radians, from the peak. */
export function lobeLiftFromPeak(kind: ValveKind, fromPeak: number): number {
  return VALVES[kind].lift(Math.abs(toDegrees(fromPeak)));
}

/** Where a lobe points when cylinder 1 fires, from the top towards the front. At its peak it points down. */
export function lobeAngle(kind: ValveKind, cylinder: number): number {
  return Math.PI + camshaftAngle(cylinderAngle(cylinder, 0) - VALVES[kind].peak);
}

/** What the lobe pushes, in millimetres. */
export function lobeLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  const fromPeak = wrapAngle(cylinderAngle(cylinder, driveAngle) - VALVES[kind].peak, CYCLE);
  return lobeLiftFromPeak(kind, camshaftAngle(fromPeak));
}

/** How far the valve is open: the lobe first takes up the clearance. */
export function valveLift(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return Math.max(0, lobeLift(kind, cylinder, driveAngle) - VALVES[kind].clearance);
}
