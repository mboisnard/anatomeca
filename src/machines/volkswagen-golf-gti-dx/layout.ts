import { toRadians } from '../../core/angle.ts';
import type { Placement, Vector } from '../../core/machine.ts';
import { beltPath, type BeltPath, type Pulley } from '../../core/mechanisms/belt.ts';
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
export function toothAngle(pulley: number): number {
  const { value: pitch } = facts.beltPitch;
  const tooth = Math.ceil((timingBelt.contacts[pulley] ?? 0) / pitch) * pitch;
  const [z, y] = timingBelt.at(tooth).position;
  const [centerZ, centerY] = pulleys(tensioner[2])[pulley]?.center ?? [0, 0];
  return Math.atan2(z - centerZ, y - centerY);
}

const beltLength = facts.beltTeeth.value * facts.beltPitch.value;

/** Like the mechanic, pushes the tensioner until the belt is exactly taut. */
function tightenBelt(): { tensionerOffset: number; belt: BeltPath } {
  let [slack, tight] = [-sprocketRadius.camshaft, sprocketRadius.camshaft];
  while (tight - slack > Number.EPSILON * beltLength) {
    const middle = (slack + tight) / 2;
    if (beltPath(pulleys(middle)).length < beltLength) slack = middle;
    else tight = middle;
  }
  return { tensionerOffset: tight, belt: beltPath(pulleys(tight)) };
}

const tightened = tightenBelt();
export const timingBelt = tightened.belt;
export const tensioner: Vector = [beltPlane, facts.tensionerHeight.value, tightened.tensionerOffset];
