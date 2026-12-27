import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { tightenBelt, type Pulley } from '../../core/mechanisms/belt.ts';
import { crossedHelices } from '../../core/mechanisms/crossed-gears.ts';
import type { Vector } from '../../core/vector.ts';
import { facts, firing } from './facts.ts';

/**
 * Where the parts are, in millimetres. The origin is on the axis of the crankshaft, in the middle of the engine:
 * x goes from the belt to the flywheel, y up, z to the front of the car.
 */
export const CYLINDERS = firing.points.map(([cylinder]) => cylinder).sort((a, b) => a - b);

const MIDDLE = (1 + CYLINDERS.length) / 2;

export function cylinderPosition(cylinder: number): number {
  return (cylinder - MIDDLE) * facts.boreSpacing.value;
}

export const deckHeight = facts.deckHeight.value;
export const headFace = deckHeight + facts.gasketThickness.value;
export const camshaftHeight = headFace + facts.headHeight.value;
/** Tip of the stem of a closed valve. */
export const valveTipHeight = camshaftHeight - facts.camBaseDiameter.value / 2 - facts.tappetHeight.value;
export const springSeatHeight = valveTipHeight - facts.springRetainerDepth.value - facts.valveSpringLength.value;

/** From the belt, the valves come in the order Ex-In, Ex-In, In-Ex, In-Ex. */
export function valvePosition(kind: 'inlet' | 'exhaust', cylinder: number): number {
  const towardsFlywheel = (kind === 'inlet') === (cylinder < MIDDLE);
  const offset = kind === 'inlet' ? facts.inletValveOffset.value : facts.exhaustValveOffset.value;
  return cylinderPosition(cylinder) + (towardsFlywheel ? offset : -offset);
}

/** The electrodes, and the turn that leans a plug drawn towards the front. */
export function sparkPlugPlacement(cylinder: number): Required<Pick<Placement, 'position' | 'rotation'>> {
  return {
    position: [cylinderPosition(cylinder), headFace + facts.sparkPlugHeight.value, facts.sparkPlugOffset.value],
    rotation: { axis: [1, 0, 0], angle: toRadians(facts.sparkPlugTilt.value) - Math.PI / 2 },
  };
}

export const beltPlane = cylinderPosition(1) - facts.beltPlane.value;
export const intermediateShaft: Vector = [0, facts.intermediateShaftHeight.value, facts.intermediateShaftOffset.value];

const SIDE_LEAN = toRadians(facts.distributorLean.value);
const FORWARD_LEAN = toRadians(facts.distributorForwardLean.value);
const BETWEEN_AXES = (facts.distributorOffset.value - facts.intermediateShaftOffset.value) / Math.cos(FORWARD_LEAN);
/** The middle of the gear of the distributor, square to its axis from the intermediate shaft. */
export const distributor: Vector = [
  facts.distributorPosition.value,
  facts.intermediateShaftHeight.value - BETWEEN_AXES * Math.sin(FORWARD_LEAN),
  facts.distributorOffset.value,
];
/** The distributor leans towards the flywheel, then around the intermediate shaft, towards the front. */
function leanAsDistributor([x, y, z]: Vector): Vector {
  const height = y * Math.cos(SIDE_LEAN) - x * Math.sin(SIDE_LEAN);
  return [
    x * Math.cos(SIDE_LEAN) + y * Math.sin(SIDE_LEAN),
    height * Math.cos(FORWARD_LEAN) - z * Math.sin(FORWARD_LEAN),
    height * Math.sin(FORWARD_LEAN) + z * Math.cos(FORWARD_LEAN),
  ];
}
/** From its gear to its cap. */
export const distributorAxis: Vector = leanAsDistributor([0, 1, 0]);
/** A point given from the gear of the distributor, as if it stood upright. */
export function onDistributor(point: Vector): Vector {
  const [x, y, z] = leanAsDistributor(point);
  return [distributor[0] + x, distributor[1] + y, distributor[2] + z];
}

const { value: gearTeeth } = facts.distributorGearTeeth;
const { value: distributorGearRadius } = facts.distributorGearRadius;
const shaftGearRadius = BETWEEN_AXES - distributorGearRadius;
const [shaftHelix, distributorHelix] = crossedHelices({
  angle: Math.PI / 2 - SIDE_LEAN,
  radii: [shaftGearRadius, distributorGearRadius],
  teeth: [gearTeeth, gearTeeth],
});
/** The two wheels that turn the distributor. Their teeth lean like a left-hand screw: the rotor turns clockwise. */
export const distributorDrive = {
  shaft: { teeth: gearTeeth, radius: shaftGearRadius, helix: -shaftHelix },
  distributor: { teeth: gearTeeth, radius: distributorGearRadius, helix: -distributorHelix },
};

export const oilFilter: Vector = [facts.oilFilterPosition.value, 0, facts.oilFilterOffset.value];

export const sprocketRadius = {
  crankshaft: pitchRadius(facts.crankshaftSprocketTeeth.value),
  camshaft: pitchRadius(facts.camshaftSprocketTeeth.value),
  intermediate: pitchRadius(facts.intermediateSprocketTeeth.value),
};

function pitchRadius(teeth: number): number {
  return (teeth * facts.beltPitch.value) / (2 * Math.PI);
}

/** The pulleys seen from the belt end, z to the right: the belt meets them in this order. */
function pulleys(tensionerOffset: number): Pulley[] {
  return [
    { center: [0, 0], radius: sprocketRadius.crankshaft },
    { center: [tensionerOffset, facts.tensionerHeight.value], radius: facts.tensionerRadius.value, outside: true },
    { center: [0, camshaftHeight], radius: sprocketRadius.camshaft },
    { center: [intermediateShaft[2], intermediateShaft[1]], radius: sprocketRadius.intermediate },
  ];
}

/** Angle, from the top towards the front, of a tooth of the belt on a pulley when cylinder 1 fires. */
function toothAngle(pulley: number): number {
  const { value: pitch } = facts.beltPitch;
  const tooth = Math.ceil((timingBelt.contacts[pulley] ?? 0) / pitch) * pitch;
  const [z, y] = timingBelt.at(tooth).position;
  const [centerZ, centerY] = pulleys(tensioner[2])[pulley]?.center ?? [0, 0];
  return Math.atan2(z - centerZ, y - centerY);
}

const tightened = tightenBelt({
  pulleysAt: pulleys,
  length: facts.beltTeeth.value * facts.beltPitch.value,
  slack: -sprocketRadius.camshaft,
  tight: sprocketRadius.camshaft,
});
export const timingBelt = tightened.belt;
export const tensioner: Vector = [beltPlane, facts.tensionerHeight.value, tightened.offset];

/** The belt meets the pulleys in this order. */
const [CRANKSHAFT_PULLEY, , CAMSHAFT_PULLEY, INTERMEDIATE_PULLEY] = [0, 1, 2, 1 + 2] as const;
export const toothAngles = {
  crankshaft: toothAngle(CRANKSHAFT_PULLEY),
  camshaft: toothAngle(CAMSHAFT_PULLEY),
  intermediate: toothAngle(INTERMEDIATE_PULLEY),
};

export const vBeltPlane = cylinderPosition(1) - facts.vBeltPlane.value;
export const coolantPump: Vector = [vBeltPlane, -facts.coolantPumpDrop.value, facts.coolantPumpOffset.value];

/** Seen from the belt end too. The alternator swings to the front to tighten the V-belt. */
const tightenedV = tightenBelt({
  pulleysAt: (alternatorOffset) => [
    { center: [0, 0], radius: facts.crankshaftPulleyDiameter.value / 2 },
    { center: [alternatorOffset, facts.alternatorHeight.value], radius: facts.alternatorPulleyDiameter.value / 2 },
    { center: [coolantPump[2], coolantPump[1]], radius: facts.coolantPumpPulleyDiameter.value / 2 },
  ],
  length: facts.vBeltLength.value,
  slack: 0,
  tight: facts.vBeltLength.value / 2,
});
export const vBelt = tightenedV.belt;
export const alternator: Vector = [vBeltPlane, facts.alternatorHeight.value, tightenedV.offset];
