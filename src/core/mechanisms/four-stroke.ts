import { toDegrees, toRadians, wrapAngle } from '../angle.ts';
import type { Phases } from '../machine.ts';
import { evenLift, type LiftLaw } from './cam.ts';
import type { Points } from './curve.ts';

/**
 * What every four-stroke machine has in common, however many chambers it has and wherever they are. The angle of a
 * chamber is that of the shaft since this chamber started to push: each one goes through the same cycle, later.
 */
const TURN = 2 * Math.PI;
/** Everything is back in place after two turns. */
export const FOUR_STROKES = 2 * TURN;

/** In the order in which a chamber goes through them, from the moment it pushes. */
const ORDER = ['power', 'exhaust', 'intake', 'compression'] as const;
export type Stroke = (typeof ORDER)[number];

export const strokeKinds: Phases<Stroke>['kinds'] = {
  intake: { tone: 'fresh' },
  compression: { tone: 'squeezed' },
  power: { tone: 'burning', drives: true },
  exhaust: { tone: 'spent' },
};

/** A stroke lasts half a turn, from one end of the travel to the other. */
export function strokeAt(angle: number): Stroke {
  const halfTurns = Math.floor(angle / Math.PI);
  return ORDER[((halfTurns % ORDER.length) + ORDER.length) % ORDER.length] ?? 'power';
}

/** The drive angle at which a chamber starts to push, from a table of chambers and degrees. */
export function startAngles(table: Points): (chamber: number) => number {
  const starts = new Map(table.map(([chamber, degrees]) => [chamber, toRadians(degrees)]));
  return (chamber) => {
    const start = starts.get(chamber);
    if (start === undefined) throw new RangeError(`No chamber ${chamber}`);
    return start;
  };
}

/** In degrees, as the documents declare it. */
export interface PortTiming {
  /** Before the top. */
  inletOpens: number;
  /** After the bottom. */
  inletCloses: number;
  /** Before the bottom. */
  exhaustOpens: number;
  /** After the top. */
  exhaustCloses: number;
}

type Ports = Readonly<Record<'inlet' | 'exhaust', number>>;

/** The angle of a chamber halfway between the opening and the closing of each port, where its lobe peaks. */
export function peakAngles(timing: PortTiming): Ports {
  return {
    exhaust: (Math.PI - toRadians(timing.exhaustOpens) + TURN + toRadians(timing.exhaustCloses)) / 2,
    inlet: (TURN - toRadians(timing.inletOpens) + TURN + Math.PI + toRadians(timing.inletCloses)) / 2,
  };
}

/** The angle of a chamber when each port starts to open. */
export function openingAngles({ inletOpens, exhaustOpens }: PortTiming): Ports {
  return { exhaust: Math.PI - toRadians(exhaustOpens), inlet: TURN - toRadians(inletOpens) };
}

/** Pushes a follower once per cycle: its shaft turns half as fast as the machine. */
export interface Lobe {
  /** The angle of the chamber when the lobe is at its highest. */
  peak: number;
  /** By the angle of the shaft of the lobe. */
  lift: LiftLaw;
  /** What the lobe takes up before it moves the follower, in millimetres. */
  clearance: number;
}

/** What the lobe pushes, in millimetres. */
export function lobeLift({ peak, lift }: Lobe, angle: number): number {
  return lift(wrapAngle(angle - peak, FOUR_STROKES) / 2);
}

/** How far the follower moves. */
export function followerLift(lobe: Lobe, angle: number): number {
  return Math.max(0, lobeLift(lobe, angle) - lobe.clearance);
}

/**
 * For documents that only give the highest lift, and the angles between which each port is open. In between, the curve
 * is only smooth. Those angles count the clearance already: nothing is left to take up.
 */
export function smoothLobes(timing: PortTiming, highest: number): Readonly<Record<keyof Ports, Lobe>> {
  const [peaks, openings] = [peakAngles(timing), openingAngles(timing)];
  function lobe(port: keyof Ports): Lobe {
    const halfOpening = toDegrees(peaks[port] - openings[port]) / 2;
    return { peak: peaks[port], lift: evenLift([[0, highest], [halfOpening, 0]]), clearance: 0 };
  }
  return { inlet: lobe('inlet'), exhaust: lobe('exhaust') };
}

/** Degrees during which a spark can be seen. The real one is over in much less. */
const SPARK_LASTS = 14;

/** From 0 to 1, for a spark drawn when the chamber starts to push. The real one comes slightly before. */
export function sparkAt(angle: number): number {
  return Math.max(0, 1 - Math.abs(toDegrees(wrapAngle(angle, FOUR_STROKES))) / SPARK_LASTS);
}
