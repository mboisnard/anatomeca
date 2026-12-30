import { toRadians } from '../../core/angle.ts';
import type { Vector2 } from '../../core/mechanisms/belt.ts';
import { crossedHelices } from '../../core/mechanisms/crossed-gears.ts';
import { along, type PushrodLinkage } from '../../core/mechanisms/pushrod.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

/**
 * The axis of the crankshaft is that of the machine, and the middle of the cylinders its origin. +x is the front of the
 * car, with the flywheel, +y the top and +z the right side of the car, with the camshaft. In a plane across the
 * crankshaft, a point is given by z then y, as it is seen from the chain.
 */
export type ValveKind = 'inlet' | 'exhaust';

const [FIRST, SECOND, LAST] = [1, 2, 2 * 2];
export const CYLINDERS = [FIRST, SECOND, FIRST + SECOND, LAST] as const;
export const VALVE_KINDS = ['inlet', 'exhaust'] as const;
export const VALVES = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => ({ kind, cylinder })));

/** Cylinder 1 is next to the flywheel. */
export function cylinderPosition(cylinder: number): number {
  return ((FIRST + LAST) / 2 - cylinder) * facts.cylinderSpacing.value;
}

/**
 * Which way a valve stands from the axis of its cylinder: 1 or -1. The inlet valves of cylinders 1 and 2 are
 * neighbours, and so are those of 3 and 4. The exhaust valves stand at the ends and in the middle.
 */
export function sideOf(kind: ValveKind, cylinder: number): 1 | -1 {
  const outwards = cylinder % 2 === 1;
  return (kind === 'exhaust') === outwards ? 1 : -1;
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
export const DECK = facts.blockHeight.value;
/** Where the head rests on its gasket, and where the rocker cover rests on the head. */
export const HEAD_FACE = DECK + facts.gasketThickness.value;
export const COVER_FACE = HEAD_FACE + facts.headHeight.value;
export const CAMSHAFT: Vector2 = [facts.camshaftOffset.value, facts.camshaftHeight.value];

export const VALVE_LEAN = toRadians(facts.valveLean.value);
export const TAPPET_LEAN = toRadians(facts.tappetLean.value);
/** Where a stem points, from its head to its end, and a tappet, from its lobe to its rod. Both lean to the left. */
export const STEM: Vector2 = [-Math.sin(VALVE_LEAN), Math.cos(VALVE_LEAN)];
const TAPPET: Vector2 = [-Math.sin(TAPPET_LEAN), Math.cos(TAPPET_LEAN)];

export const STEM_END: Vector2 = [-facts.stemEndOffset.value, HEAD_FACE + facts.stemEndHeight.value];
/** The centre of the face of a closed inlet valve. */
export const VALVE_FACE = along(STEM_END, STEM, -facts.inletLength.value);

/** The centres of the balls of a rod, at rest: in the tappet, then under the screw of the rocker. */
export const ROD_FOOT = along(CAMSHAFT, TAPPET, facts.tappetSeat.value);
const ROD_END: Vector2 = [facts.rodEndOffset.value, HEAD_FACE + facts.rodEndHeight.value];
/** The shaft on which every rocker turns, over the axis of the cylinders. */
export const ROCKER_SHAFT: Vector2 = [facts.rockerShaftOffset.value, HEAD_FACE + facts.rockerShaftHeight.value];

/** All that a lobe pushes. The form measures the valves with a clearance that is not the one of a running engine. */
export function linkageOf(clearance: number): PushrodLinkage {
  return {
    foot: ROD_FOOT,
    head: ROD_END,
    pivot: ROCKER_SHAFT,
    tip: along(STEM_END, STEM, facts.rockerTipRadius.value + clearance),
    push: TAPPET,
    give: [-STEM[0], -STEM[1]],
    clearance,
  };
}

/** The shaft of the distributor and of the oil pump leans away from the cylinders on its way up. */
export const DISTRIBUTOR_LEAN = toRadians(facts.distributorLean.value);
/** A point given from the level of the crankshaft, up along this shaft, as if it stood upright. */
export function onDistributor([x, y, z]: Vector): Vector {
  return [
    x,
    y * Math.cos(DISTRIBUTOR_LEAN) - z * Math.sin(DISTRIBUTOR_LEAN),
    facts.distributorOffset.value + y * Math.sin(DISTRIBUTOR_LEAN) + z * Math.cos(DISTRIBUTOR_LEAN),
  ];
}
const fromFoot = CAMSHAFT[0] - facts.distributorOffset.value;
/** How far along this shaft its gear meets that of the camshaft, and how far apart the two shafts are there. */
export const GEAR_HEIGHT = CAMSHAFT[1] * Math.cos(DISTRIBUTOR_LEAN) + fromFoot * Math.sin(DISTRIBUTOR_LEAN);
const BETWEEN_SHAFTS = CAMSHAFT[1] * Math.sin(DISTRIBUTOR_LEAN) - fromFoot * Math.cos(DISTRIBUTOR_LEAN);

const { value: camshaftTeeth } = facts.camshaftGearTeeth;
const { value: distributorTeeth } = facts.distributorGearTeeth;
const { value: distributorGear } = facts.distributorGearRadius;
const camshaftGear = BETWEEN_SHAFTS - distributorGear;
const [camshaftHelix, distributorHelix] = crossedHelices({
  angle: Math.PI / 2,
  radii: [camshaftGear, distributorGear],
  teeth: [camshaftTeeth, distributorTeeth],
});
/** The two wheels that turn the distributor, clockwise seen from above: their teeth lean like a left-hand screw. */
export const distributorDrive = {
  camshaft: { teeth: camshaftTeeth, radius: camshaftGear, helix: -camshaftHelix },
  distributor: { teeth: distributorTeeth, radius: distributorGear, helix: -distributorHelix },
};
