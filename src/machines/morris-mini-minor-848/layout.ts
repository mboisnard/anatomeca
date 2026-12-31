import { toRadians } from '../../core/angle.ts';
import type { Vector2 } from '../../core/mechanisms/belt.ts';
import { along, type PushrodLinkage } from '../../core/mechanisms/pushrod.ts';
import { facts } from './facts.ts';

/**
 * The engine lies across the car. The axis of the crankshaft is that of the machine, and the middle of the cylinders
 * its origin. +x is the right side of the car, with the flywheel, +y the top and +z the rear of the car, with the
 * camshaft and the manifolds. In a plane across the crankshaft, a point is given by y then z: the angles go from the
 * top towards the camshaft.
 */
export type ValveKind = 'inlet' | 'exhaust';

const [FIRST, LAST] = [1, 2 * 2];
/** The cylinders of the flywheel are on the positive side: cylinder 1 is next to the chain. */
const MIDDLE = (FIRST + LAST) / 2;

function sideOf(cylinder: number): number {
  return Math.sign(cylinder - MIDDLE);
}

function isOuter(cylinder: number): boolean {
  return cylinder === FIRST || cylinder === LAST;
}

export function cylinderPosition(cylinder: number): number {
  const fromTheMiddle = facts.middleSpacing.value / 2 + (isOuter(cylinder) ? facts.pairSpacing.value : 0);
  return sideOf(cylinder) * fromTheMiddle;
}

const OUTER_VALVES = { inlet: facts.outerInletValve.value, exhaust: facts.outerExhaustValve.value };
const INNER_VALVES = { inlet: facts.innerInletValve.value, exhaust: facts.innerExhaustValve.value };

/** Of the valve, and of the rocker, the rod, the tappet and the lobe that open it: they are all in one plane. */
export function valvePosition(kind: ValveKind, cylinder: number): number {
  const valves = isOuter(cylinder) ? OUTER_VALVES : INNER_VALVES;
  return sideOf(cylinder) * valves[kind];
}

export const CRANK_RADIUS = facts.stroke.value / 2;
export const CAM_LIFT = facts.camReach.value - facts.camBaseRadius.value;
/** Where the head rests on its gasket. */
const HEAD_FACE = facts.blockHeight.value + facts.gasketThickness.value;

/** The valves and the tappets stand upright. */
const UP: Vector2 = [1, 0];
const DOWN: Vector2 = [-1, 0];

/** The centre of the face of a closed valve. */
export const VALVE_FACE: Vector2 = [HEAD_FACE + facts.valveFaceHeight.value, facts.valveOffset.value];
const STEM_END = along(VALVE_FACE, UP, facts.valveLength.value);

const CAMSHAFT: Vector2 = [facts.camshaftHeight.value, facts.camshaftOffset.value];
/** The centres of the balls of a rod, at rest: in the tappet, then under the screw of the rocker. */
const ROD_FOOT = along(CAMSHAFT, UP, facts.tappetSeat.value);
const ROD_END: Vector2 = [HEAD_FACE + facts.rodEndHeight.value, facts.rodEndOffset.value];
/** The shaft on which every rocker turns. */
const ROCKER_SHAFT: Vector2 = [HEAD_FACE + facts.rockerShaftHeight.value, facts.rockerShaftOffset.value];

/** All that a lobe pushes. The form of 1959 measures the timing with more clearance than a running engine has. */
export function linkageOf(clearance: number): PushrodLinkage {
  return {
    foot: ROD_FOOT,
    head: ROD_END,
    pivot: ROCKER_SHAFT,
    tip: along(STEM_END, UP, facts.rockerTipRadius.value + clearance),
    push: UP,
    give: DOWN,
    clearance,
  };
}

const INPUT_GEAR_ANGLE = toRadians(facts.inputGearAngle.value);
/** From the idler to the input shaft. The idler meshes with two gears that have the same teeth, so it is as far. */
const IDLER_TO_INPUT = facts.primaryToIdler.value;

/** The idler, straight under the crankshaft, then the shaft that enters the gearbox. */
export const IDLER_SHAFT: Vector2 = along([0, 0], DOWN, facts.primaryToIdler.value);
export const INPUT_SHAFT: Vector2 = along(
  IDLER_SHAFT,
  [-Math.cos(INPUT_GEAR_ANGLE), -Math.sin(INPUT_GEAR_ANGLE)],
  IDLER_TO_INPUT,
);
