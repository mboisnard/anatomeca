import { toRadians } from '../../core/angle.ts';
import { crestAngle, slotCurrent, toothField, type Winding } from '../../core/mechanisms/rotating-field.ts';
import { settle, type Selection, type Selector } from '../../core/selector.ts';
import { doneAt, travelledAt, type Stage } from '../../core/stage.ts';
import type { MachineState } from '../../core/state.ts';
import { facts } from './facts.ts';

const TURN = 2 * Math.PI;
const FIRST_REDUCTION = facts.motorPinionTeeth.value / facts.intermediateWheelTeeth.value;
const SECOND_REDUCTION = facts.outputPinionTeeth.value / facts.ringTeeth.value;
const PLANET_RATIO = facts.sideGearTeeth.value / facts.planetTeeth.value;

export const WINDING: Winding = { slots: facts.slots.value, polePairs: facts.poles.value / 2 };
const SLOT_PITCH = TURN / WINDING.slots;
/** The top of the stator is a tooth, between two slots. */
const FIRST_SLOT = SLOT_PITCH / 2;

export const SITUATIONS = ['straight', 'bend', 'braking'] as const;
export type Situation = (typeof SITUATIONS)[number];

/** Turns of the motor that bring the gears back in place on a straight road: both wheels are free of common factors. */
export const CYCLE = facts.intermediateWheelTeeth.value * facts.ringTeeth.value * TURN;

/** The current fades and grows again while the rotor turns once. */
const PASSAGE = TURN;
const WHOLE: Stage = [0, 1];

/** How far one wheel is ahead of the middle of the axle, in radians, for a motor that turns by 1. */
const LEAD_RATE: Readonly<Record<Situation, number>> = {
  straight: 0,
  bend: facts.bendShare.value * axleAngle(1),
  braking: 0,
};
/** The motor pulls the car, or the car turns the motor and the current comes back the other way. */
const EFFORT: Readonly<Record<Situation, number>> = { straight: 1, bend: 1, braking: -1 };

/** The visitor chooses what the car does. */
export const selector: Selector = {
  settings: SITUATIONS,
  passageAngle: PASSAGE,
  anglesIn: (setting, driveAngle) => ({ lead: driveAngle * LEAD_RATE[situationOf(setting)] }),
  anglesAfter: (turn, before, progress) => ({ lead: leadOf(before) + leadDuring(turn, before, progress) }),
};

/** A gear pair turns the shaft the other way. */
export function intermediateAngle(motorAngle: number): number {
  return -motorAngle * FIRST_REDUCTION;
}

/** The second pair turns it back: the axle goes the same way as the motor. */
export function axleAngle(motorAngle: number): number {
  return -intermediateAngle(motorAngle) * SECOND_REDUCTION;
}

/** Of the two wheels of the car. What one gains, the other loses. */
export function wheelAngles(state: MachineState): { outer: number; inner: number } {
  const [middle, lead] = [axleAngle(state.driveAngle), leadOf(selectionOf(state))];
  return { outer: middle + lead, inner: middle - lead };
}

/** The planets of the differential only turn on their pin when the wheels do not go equally fast. */
export function planetAngle(state: MachineState): number {
  return leadOf(selectionOf(state)) * PLANET_RATIO;
}

/** From 1 when the motor pulls the car to -1 when the car turns the motor. */
export function effortAt(state: MachineState): number {
  const { from, to, progress } = selectionOf(state);
  const [before, after] = [EFFORT[situationOf(from)], EFFORT[situationOf(to)]];
  return before + (after - before) * doneAt(WHOLE, progress);
}

/** Whether the field runs ahead of the magnets and pulls them, or behind and holds them back. */
type Side = 1 | -1;

/** The field changes sides when there is no current left: nothing jumps. */
function sideAt(state: MachineState): Side {
  return effortAt(state) < 0 ? -1 : 1;
}

/** Of the current. It goes through as many periods as the rotor has pairs of poles, for one turn of the rotor. */
export function electricalAngle(motorAngle: number, side: Side = 1): number {
  return motorAngle * WINDING.polePairs + startOf(fieldAngle(0, side));
}

/** Around the shaft, from the top. */
export function slotAngle(slot: number): number {
  return FIRST_SLOT + slot * SLOT_PITCH;
}

/** From -1 to 1, positive when the current flows towards the reducer. */
export function currentIn(slot: number, state: MachineState): number {
  return Math.abs(effortAt(state)) * slotCurrent(WINDING, slot, electricalAngle(state.driveAngle, sideAt(state)));
}

/** Of a tooth between two slots, from -1 to 1. It is a north pole for the rotor above 0. */
export function fieldIn(tooth: number, state: MachineState): number {
  return Math.abs(effortAt(state)) * toothField(WINDING, tooth, electricalAngle(state.driveAngle, sideAt(state)));
}

/**
 * Of a north pole that the coils make, around the shaft from the top, where a north pole of the rotor starts. When the
 * motor pulls, it runs behind that pole and pushes it on, and in front of a south pole, which it pulls along. When the
 * car slows down, the two poles change sides. The documents only give the angle of a motor that pulls.
 */
export function fieldAngle(motorAngle: number, side: Side = 1): number {
  return motorAngle + side * (toRadians(facts.fieldLead.value) - TURN / facts.poles.value);
}

/** The current that flows towards the reducer is the strongest a quarter of a wave behind a north pole of the coils. */
function startOf(northPole: number): number {
  const crest = northPole - TURN / WINDING.polePairs / 2 / 2;
  return (crest - FIRST_SLOT - crestAngle(WINDING, 0)) * WINDING.polePairs;
}

function selectionOf({ driveAngle, selection = settle(selector, driveAngle) }: MachineState): Selection {
  return selection;
}

function leadOf({ angles: { lead = 0 } }: Selection): number {
  return lead;
}

function leadDuring(turn: number, before: Selection, progress: number): number {
  const [from, to] = [LEAD_RATE[situationOf(before.from)], LEAD_RATE[situationOf(before.to)]];
  if (before.progress === 1) return turn * to;
  const travelled = travelledAt(WHOLE, progress) - travelledAt(WHOLE, before.progress);
  return Math.sign(turn) * PASSAGE * (from * (progress - before.progress) + (to - from) * travelled);
}

function situationOf(setting: string): Situation {
  const situation = SITUATIONS.find((known) => known === setting);
  if (!situation) throw new RangeError(`No situation ${setting}`);
  return situation;
}
