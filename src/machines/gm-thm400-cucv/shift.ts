import { doneAt, travelledAt, type Stage } from '../../core/stage.ts';
import { isForward, speedsIn, STANDSTILL, type Gear, type Members } from './gears.ts';

/** The order is that of the gearbox, the lengths let the eye follow. */
const POWER_SHIFT = {
  /** The pistons squeeze the plates, or let them go. */
  apply: [0, 0.2],
  /** The plates slip on each other, until both sides turn at the same speed. */
  match: [0.2, 1],
} as const satisfies Record<string, Stage>;

/** Into neutral or reverse, and out of them, the truck stands still first. */
const STANDING_SHIFT = {
  release: [0, 0.1],
  coast: [0.1, 0.35],
  /** The clutch stops the turbine, or lets it go. The engine turns on: only the oil slips. */
  apply: [0.35, 0.6],
  /** The driver lets go of the brake. */
  start: [0.6, 1],
} as const satisfies Record<string, Stage>;

/** The driver moves the lever at the start of a change. */
export const LEVER: Stage = [0, 0.1];

/** How far the engine turns during a change of gear, in radians. */
export const SHIFT_ANGLE = 6 * Math.PI;

export interface Shift {
  from: Gear;
  to: Gear;
  progress: number;
}

/** From one set of speeds to the next. */
interface Leg {
  during: Stage;
  to: Members;
}

/** How far a member has gone since the start of the change, for an engine that turns by 1 until its end. */
export function travelOf(member: keyof Members, { from, to, progress }: Shift): number {
  let speed = speedsIn(from)[member];
  let travel = speed * progress;
  for (const { during, to: speeds } of legsOf(from, to)) {
    travel += (speeds[member] - speed) * travelledAt(during, progress);
    speed = speeds[member];
  }
  return travel;
}

/**
 * How firmly a clutch or a band holds, from 0 to 1.
 * @param before whether it holds in the gear that goes
 * @param after whether it holds in the gear that comes
 */
export function gripAt({ from, to, progress }: Shift, { before, after }: { before: boolean; after: boolean }): number {
  if (progress === 1) return Number(after);
  if (isPowerShift(from, to)) {
    return Number(before) + (Number(after) - Number(before)) * doneAt(POWER_SHIFT.apply, progress);
  }
  return Number(before) * (1 - doneAt(STANDING_SHIFT.release, progress))
    + Number(after) * doneAt(STANDING_SHIFT.apply, progress);
}

/** The gear that carries the torque at this moment. Between two gears that both need the truck to stand, none does. */
export function pullingGear({ from, to, progress }: Shift): Gear {
  if (isPowerShift(from, to)) return progress < POWER_SHIFT.apply[1] ? from : to;
  if (progress < STANDING_SHIFT.release[1]) return from;
  return progress < STANDING_SHIFT.apply[0] ? 'neutral' : to;
}

function legsOf(from: Gear, to: Gear): readonly Leg[] {
  if (from === to) return [];
  if (isPowerShift(from, to)) return [{ during: POWER_SHIFT.match, to: speedsIn(to) }];
  if (to === 'neutral') return [{ during: STANDING_SHIFT.coast, to: speedsIn(to) }];
  const { turbine, stator } = speedsIn(from);
  return [
    { during: STANDING_SHIFT.coast, to: { ...STANDSTILL, turbine, stator } },
    { during: STANDING_SHIFT.apply, to: STANDSTILL },
    { during: STANDING_SHIFT.start, to: speedsIn(to) },
  ];
}

function isPowerShift(from: Gear, to: Gear): boolean {
  return isForward(from) && isForward(to);
}
