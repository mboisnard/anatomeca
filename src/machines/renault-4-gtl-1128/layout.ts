import { toRadians } from '../../core/angle.ts';
import type { Vector2 } from '../../core/mechanisms/belt.ts';
import type { PushrodLinkage } from '../../core/mechanisms/pushrod.ts';
import { facts } from './facts.ts';

/**
 * The axis of the crankshaft is that of the machine, and the middle of the cylinders its origin. +x is the front of the
 * car, with the flywheel, +y the top and +z the right side of the car, with the camshaft. In a plane across the
 * crankshaft, a point is given by y then z: the angles go from the top towards the camshaft.
 */
export type ValveKind = 'inlet' | 'exhaust';

const [FIRST, LAST] = [1, 2 * 2];

/** Cylinder 1 is next to the flywheel. */
export function cylinderPosition(cylinder: number): number {
  return ((FIRST + LAST) / 2 - cylinder) * facts.cylinderSpacing.value;
}

/**
 * Which way a valve stands from the axis of its cylinder: 1 or -1. The inlet valves of cylinders 1 and 2 are
 * neighbours, and so are those of 3 and 4. The exhaust valves stand at the ends and in the middle.
 */
function sideOf(kind: ValveKind, cylinder: number): number {
  const outwards = cylinder % 2 === 1 ? 1 : -1;
  return kind === 'exhaust' ? outwards : -outwards;
}

export function valvePosition(kind: ValveKind, cylinder: number): number {
  const offset = kind === 'inlet' ? facts.inletValveOffset.value : facts.exhaustValveOffset.value;
  return cylinderPosition(cylinder) + sideOf(kind, cylinder) * offset;
}

/** Of the tappet and its lobe. The rocker joins it to its valve, a little aside. */
export function tappetPosition(kind: ValveKind, cylinder: number): number {
  return cylinderPosition(cylinder) + sideOf(kind, cylinder) * facts.tappetSpread.value;
}

export const CRANK_RADIUS = facts.stroke.value / 2;
/** Where the head rests on its gasket. */
const HEAD_FACE = facts.blockHeight.value + facts.gasketThickness.value;
const CAMSHAFT: Vector2 = [facts.camshaftHeight.value, facts.camshaftOffset.value];

const VALVE_LEAN = toRadians(facts.valveLean.value);
export const TAPPET_LEAN = toRadians(facts.tappetLean.value);
/** Where a stem points, from its head to its end, and a tappet, from its lobe to its rod. Both lean to the left. */
const STEM: Vector2 = [Math.cos(VALVE_LEAN), -Math.sin(VALVE_LEAN)];
const TAPPET: Vector2 = [Math.cos(TAPPET_LEAN), -Math.sin(TAPPET_LEAN)];

const INLET_END: Vector2 = [HEAD_FACE + facts.stemEndHeight.value, -facts.stemEndOffset.value];
/** The centre of the face of a closed valve. The two kinds are level, with stems of different lengths. */
export const VALVE_FACE = along(INLET_END, STEM, -facts.inletLength.value);
const LENGTHS = { inlet: facts.inletLength.value, exhaust: facts.exhaustLength.value };

/** The centres of the balls of a rod, at rest: in the tappet, then under the screw of the rocker. */
const ROD_FOOT = along(CAMSHAFT, TAPPET, facts.tappetSeat.value);
const ROD_END: Vector2 = [HEAD_FACE + facts.rodEndHeight.value, facts.rodEndOffset.value];
/** The shaft on which every rocker turns, nearly over the axis of the cylinders. */
const ROCKER_SHAFT: Vector2 = [HEAD_FACE + facts.rockerShaftHeight.value, facts.rockerShaftOffset.value];

/** All that a lobe pushes. The form measures the valves with a clearance that is not the one of a running engine. */
export function linkageOf(kind: ValveKind, clearance: number): PushrodLinkage {
  const stemEnd = along(VALVE_FACE, STEM, LENGTHS[kind]);
  return {
    foot: ROD_FOOT,
    head: ROD_END,
    pivot: ROCKER_SHAFT,
    tip: along(stemEnd, STEM, facts.rockerTipRadius.value + clearance),
    push: TAPPET,
    give: [-STEM[0], -STEM[1]],
    clearance,
  };
}

function along([y, z]: Vector2, [dy, dz]: Vector2, distance: number): Vector2 {
  return [y + dy * distance, z + dz * distance];
}
