import { wrapAngle } from '../../core/angle.ts';
import { facts } from './facts.ts';
import { turnsIn, type Gear } from './gears.ts';
import { doneAt, SHIFT_ANGLE, STAGES, travelledAt, type Shift } from './shift.ts';

const TURN = 2 * Math.PI;
const FINAL_DRIVE = facts.outputPinionTeeth.value / facts.differentialRingTeeth.value;

/**
 * How far both shafts have turned, in radians. The angle of the drive alone does not tell: while the gear changes, the
 * clutch is open, the car rolls on and the primary shaft takes another speed.
 */
export interface Shafts extends Shift {
  primary: number;
  secondary: number;
}

/** As if the gearbox had turned from 0 in this gear. */
export function settle(gear: Gear, driveAngle: number): Shafts {
  return { from: gear, to: gear, progress: 1, primary: driveAngle, secondary: driveAngle * turnsIn(gear) };
}

export function shiftTo(gear: Gear, { to, ...shafts }: Shafts): Shafts {
  return { ...shafts, from: to, to: gear, progress: 0 };
}

/** After the drive has turned by this much, backwards when negative. */
export function turnBy(angle: number, before: Shafts): Shafts {
  const progress = Math.min(1, before.progress + Math.abs(angle) / SHIFT_ANGLE);
  const shifting = Math.sign(angle) * SHIFT_ANGLE;
  const settled = angle - shifting * (progress - before.progress);
  const turned = {
    ...before,
    primary: before.primary + settled + shifting * (primaryTravel(before, progress) - primaryTravel(before)),
    secondary: before.secondary + settled * turnsIn(before.to)
      + shifting * (secondaryTravel(before, progress) - secondaryTravel(before)),
  };
  return { ...turned, progress, primary: turned.primary + alignment(turned, progress) };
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
  const stops = to === 'neutral' || (from !== to && [from, to].includes('reverse'));
  return stops ? 0 : turnsIn(from);
}

/** What the primary shaft turns by to let the teeth in. The secondary shaft does not give way: it holds the car. */
function alignment(shafts: Shafts, progress: number): number {
  const done = doneAt(STAGES.align, shafts.progress);
  if (shafts.to === 'neutral' || done === 1) return 0;
  return -misalignment(shafts) * ((doneAt(STAGES.align, progress) - done) / (1 - done));
}

/** How far the primary shaft is from the nearest place where the new gear engages, in radians. */
export function misalignment({ to, primary, secondary }: Omit<Shafts, 'from' | 'progress'>): number {
  const teeth = to === 'reverse' ? facts.reverseSecondaryTeeth.value : facts.dogTeeth.value;
  // The free wheel of the fifth gear is on the primary shaft itself, the others are on the secondary shaft
  const pitch = TURN / teeth / (to === 'fifth' ? 1 : Math.abs(turnsIn(to)));
  return wrapAngle(primary - secondary / turnsIn(to), pitch);
}

/** The differential turns as one block, and both wheels of the car with it, when the car drives straight ahead. */
export function differentialAngle(secondary: number): number {
  return -secondary * FINAL_DRIVE;
}
