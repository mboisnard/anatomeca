import { wrapAngle } from '../../core/angle.ts';
import { settle, type Selection, type Selector } from '../../core/selector.ts';
import { doneAt, travelledAt } from '../../core/stage.ts';
import type { MachineState } from '../../core/state.ts';
import { facts } from './facts.ts';
import { GEARS, isGear, turnsIn, type Gear } from './gears.ts';
import { SHIFT_ANGLE, STAGES } from './shift.ts';

const TURN = 2 * Math.PI;
const FINAL_DRIVE = facts.outputPinionTeeth.value / facts.differentialRingTeeth.value;

/**
 * How far both shafts have turned, in radians. The angle of the drive alone does not tell: while the gear changes, the
 * clutch is open, the car rolls on and the primary shaft takes another speed.
 */
export interface Shafts {
  primary: number;
  secondary: number;
}

export interface Shift {
  from: Gear;
  to: Gear;
  progress: number;
}

/**
 * Turns of the drive that bring every wheel back in place, whatever the gear. A visitor never sees the end of them: it
 * would take years.
 */
const TURNS = [
  facts.firstSecondaryTeeth.value,
  facts.secondSecondaryTeeth.value,
  facts.fourthSecondaryTeeth.value,
  facts.fifthPrimaryTeeth.value,
  facts.fifthSecondaryTeeth.value,
  facts.reverseSecondaryTeeth.value,
  facts.idlerTeeth.value,
  facts.differentialRingTeeth.value,
].reduce((product, teeth) => product * teeth, 1);
export const CYCLE = TURNS * TURN;

/** The gear is what the visitor chooses. */
export const selector: Selector = {
  settings: GEARS,
  passageAngle: SHIFT_ANGLE,
  anglesIn: (setting, driveAngle) => ({ primary: driveAngle, secondary: driveAngle * turnsIn(gearOf(setting)) }),
  anglesAfter: (turn, before, progress) => ({ ...after(turn, { ...shiftOf(before), ...shaftsOf(before) }, progress) }),
};

export function shiftAt({ driveAngle, selection = settle(selector, driveAngle) }: MachineState): Shift & Shafts {
  return { ...shiftOf(selection), ...shaftsOf(selection) };
}

function after(turn: number, before: Shift & Shafts, progress: number): Shafts {
  if (before.progress === 1) {
    return { primary: before.primary + turn, secondary: before.secondary + turn * turnsIn(before.to) };
  }
  const passage = Math.sign(turn) * SHIFT_ANGLE;
  const primary = before.primary + passage * (primaryTravel(before, progress) - primaryTravel(before));
  const secondary = before.secondary + passage * (secondaryTravel(before, progress) - secondaryTravel(before));
  return { primary: primary + alignment({ ...before, primary, secondary }, progress), secondary };
}

/** From the start of a change of gear, for a drive that turns by 1 until its end. */
function secondaryTravel({ from, to, ...shift }: Shift, progress = shift.progress): number {
  const rolling = rollingSpeed(from, to);
  return turnsIn(from) * progress
    + (rolling - turnsIn(from)) * travelledAt(STAGES.match, progress)
    + (turnsIn(to) - rolling) * travelledAt(STAGES.resume, progress);
}

/** In neutral, no wheel holds the primary shaft: it turns with the drive. */
function primaryTravel({ from, to, ...shift }: Shift, progress = shift.progress): number {
  if (to === 'neutral') return progress;
  const matched = rollingSpeed(from, to) / turnsIn(to);
  return progress + (matched - 1) * (travelledAt(STAGES.match, progress) - travelledAt(STAGES.resume, progress));
}

/** The car rolls on while the gear changes. It has to stand still to go into reverse, or out of it. */
function rollingSpeed(from: Gear, to: Gear): number {
  return to === 'neutral' || [from, to].includes('reverse') ? 0 : turnsIn(from);
}

/** What the primary shaft turns by to let the teeth in. The secondary shaft does not give way: it holds the car. */
function alignment(shift: Shift & Shafts, progress: number): number {
  const done = doneAt(STAGES.align, shift.progress);
  if (shift.to === 'neutral' || done === 1) return 0;
  return -misalignment(shift) * ((doneAt(STAGES.align, progress) - done) / (1 - done));
}

/** How far the primary shaft is from the nearest place where a gear engages, in radians. */
export function misalignment({ to, primary, secondary }: Pick<Shift, 'to'> & Shafts): number {
  const teeth = to === 'reverse' ? facts.reverseSecondaryTeeth.value : facts.dogTeeth.value;
  // The free wheel of the fifth gear is on the primary shaft itself, the others are on the secondary shaft
  const pitch = TURN / teeth / (to === 'fifth' ? 1 : Math.abs(turnsIn(to)));
  return wrapAngle(primary - secondary / turnsIn(to), pitch);
}

/** The differential turns as one block, and both wheels of the car with it, when the car drives straight ahead. */
export function differentialAngle(secondary: number): number {
  return -secondary * FINAL_DRIVE;
}

/** From 0 when nothing moves a gear to 1 when it holds. A sleeve stops on its way while the cones rub. */
export function engagement(gear: Gear, { from, to, progress }: Shift): number {
  if (progress === 1) return gear === to ? 1 : 0;
  if (gear === from) return 1 - doneAt(STAGES.release, progress);
  if (gear !== to) return 0;
  const waiting = gear === 'reverse' ? 0 : facts.blockedTravel.value / facts.sleeveTravel.value;
  return waiting * doneAt(STAGES.approach, progress) + (1 - waiting) * doneAt(STAGES.engage, progress);
}

/** How much a cone rubs, from 0 to 1. The friction holds the ring aside, where its teeth stop the sleeve. */
function friction(gear: Gear, { to, progress }: Shift): number {
  if (gear !== to || progress === 1) return 0;
  return doneAt(STAGES.approach, progress) - doneAt(STAGES.align, progress);
}

/** How far the friction holds the ring of a gear aside, in radians: a quarter of the way from one tooth to the next. */
export function ringLag(gear: Gear, shift: Shift): number {
  const rolling = rollingSpeed(shift.from, shift.to);
  const [wheel, hub] = gear === 'fifth' ? [rolling / turnsIn(gear), 1] : [turnsIn(gear), rolling];
  return Math.sign(wheel - hub) * friction(gear, shift) * (TURN / facts.dogTeeth.value / 2 / 2);
}

function shiftOf({ from, to, progress }: Selection): Shift {
  return { from: gearOf(from), to: gearOf(to), progress };
}

function shaftsOf({ angles: { primary = 0, secondary = 0 } }: Selection): Shafts {
  return { primary, secondary };
}

function gearOf(setting: string): Gear {
  if (!isGear(setting)) throw new RangeError(`No gear ${setting}`);
  return setting;
}
