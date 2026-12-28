import { carrierTurn } from '../../core/mechanisms/planetary.ts';
import { settle, type Selection, type Selector } from '../../core/selector.ts';
import type { MachineState } from '../../core/state.ts';
import { facts } from './facts.ts';
import { GEARS, isGear, speedsIn, type Gear, type Members } from './gears.ts';
import { gripAt, SHIFT_ANGLE, travelOf, type Shift } from './shift.ts';

const SET = { sun: facts.sunTeeth.value, planet: facts.planetTeeth.value, ring: facts.ringTeeth.value };

/** What oil under pressure engages. The front band is missing: it only holds when the driver keeps a lower range. */
export const ELEMENTS = ['forwardClutch', 'intermediateClutch', 'directClutch', 'rearBand'] as const;
export type Element = (typeof ELEMENTS)[number];

const HOLDING: Readonly<Record<Gear, readonly Element[]>> = {
  neutral: [],
  first: ['forwardClutch'],
  second: ['forwardClutch', 'intermediateClutch'],
  third: ['forwardClutch', 'intermediateClutch', 'directClutch'],
  reverse: ['directClutch', 'rearBand'],
};

/** How far each member has turned, in radians, the way the engine turns. */
export interface Turns extends Members {
  /** The rear carrier, the front ring and the shaft that leaves the gearbox. */
  output: number;
  /** The front carrier. */
  reactionCarrier: number;
}

export const selector: Selector = {
  settings: GEARS,
  passageAngle: SHIFT_ANGLE,
  anglesIn: (setting, driveAngle) => mapMembers((member) => driveAngle * speedsIn(gearOf(setting))[member]),
  anglesAfter: (turn, before, progress) => {
    const angles = anglesOf(before);
    return mapMembers((member) => angles[member] + turnDuring(member, turn, shiftOf(before), progress));
  },
};

export function turnsAt({ driveAngle, selection = settle(selector, driveAngle) }: MachineState): Turns {
  const turns = anglesOf(selection);
  const output = carrierTurn(SET, turns.sun, turns.drivenRing);
  return { ...turns, output, reactionCarrier: carrierTurn(SET, turns.sun, output) };
}

export function shiftOf({ from, to, progress }: Selection): Shift {
  return { from: gearOf(from), to: gearOf(to), progress };
}

/** How firmly the oil holds a clutch or a band, from 0 to 1. */
export function applied(element: Element, shift: Shift): number {
  return gripAt(shift, { before: HOLDING[shift.from].includes(element), after: HOLDING[shift.to].includes(element) });
}

function turnDuring(member: keyof Members, turn: number, before: Shift, progress: number): number {
  if (before.progress === 1) return turn * speedsIn(before.to)[member];
  return Math.sign(turn) * SHIFT_ANGLE * (travelOf(member, { ...before, progress }) - travelOf(member, before));
}

function anglesOf({ angles: { turbine = 0, stator = 0, sun = 0, drivenRing = 0, outerRace = 0 } }: Selection): Members {
  return { turbine, stator, sun, drivenRing, outerRace };
}

function mapMembers(valueOf: (member: keyof Members) => number): Record<keyof Members, number> {
  return {
    turbine: valueOf('turbine'),
    stator: valueOf('stator'),
    sun: valueOf('sun'),
    drivenRing: valueOf('drivenRing'),
    outerRace: valueOf('outerRace'),
  };
}

function gearOf(setting: string): Gear {
  if (!isGear(setting)) throw new RangeError(`No gear ${setting}`);
  return setting;
}
