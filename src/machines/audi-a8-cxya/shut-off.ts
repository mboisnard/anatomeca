import { toRadians, wrapAngle } from '../../core/angle.ts';
import {
  followerLift,
  FOUR_STROKES,
  openingAngles,
  smoothLobes,
  strokeAt,
  type Stroke,
} from '../../core/mechanisms/four-stroke.ts';
import { settle, type Selection, type Selector } from '../../core/selector.ts';
import { doneAt } from '../../core/stage.ts';
import type { MachineState } from '../../core/state.ts';
import { facts, firing, firingOnFour } from './facts.ts';
import { VALVE_KINDS, type ValveKind } from './layout.ts';
import { cylinderAngle } from './motion.ts';

/**
 * How the engine runs on four cylinders. The cams of cylinders 2, 3, 5 and 8 can slide along their shaft: each valve
 * then follows a round track, which never opens it. A pin enters a groove of the cams, and the turning shaft does the
 * rest, at the end of the time when the valves are shut.
 */
const TIMING = {
  // The shared mechanism counts from before the top
  inletOpens: -facts.inletOpens.value,
  inletCloses: facts.inletCloses.value,
  exhaustOpens: facts.exhaustOpens.value,
  exhaustCloses: facts.exhaustCloses.value,
};
export const LOBES = smoothLobes(TIMING, facts.valveLift.value);
const OPENINGS = openingAngles(TIMING);

const ON_FOUR = firingOnFour.points.map(([cylinder]) => cylinder);
export const SHUT_OFF = firing.points.map(([cylinder]) => cylinder).filter((cylinder) => !ON_FOUR.includes(cylinder));

const GROOVE = toRadians(facts.camSlideAngle.value);
/** What is left of a groove once the computer has rounded its many small turns, in radians. */
const NOTHING = 1e-9;
/** No more than a groove, so that the cams of the exhaust are in place before those of the inlet start. */
const LONGEST_TURN = GROOVE;
/** Three turns: the last cams may have just missed their pin, and need a whole cycle to meet it again. */
const PASSAGE_ANGLE = 1.5 * FOUR_STROKES;

/** The number of cylinders is what the visitor chooses. */
export const selector: Selector = {
  settings: ['eight', 'four'],
  passageAngle: PASSAGE_ANGLE,
  anglesIn: (setting, driveAngle) => {
    const angles: Record<string, number> = { crankshaft: driveAngle };
    for (const cylinder of SHUT_OFF) {
      for (const kind of VALVE_KINDS) angles[grooveOf(kind, cylinder)] = setting === 'four' ? GROOVE : 0;
    }
    return angles;
  },
  anglesAfter: (turn, { to, angles }) => {
    const steps = Math.max(1, Math.ceil(Math.abs(turn) / LONGEST_TURN));
    return Array.from({ length: steps }).reduce<Selection['angles']>((before) => (
      slide(before, turn / steps, to === 'four')), angles);
  },
};

/** The name of what the selection remembers: how far the groove of these cams has turned around its pin, in radians. */
function grooveOf(kind: ValveKind, cylinder: number): string {
  return `${kind}-${cylinder}`;
}

/**
 * The exhaust goes first: it locks the burnt gas in, as the course says on p. 27. The course does not give the order of
 * the way back. The exhaust also goes first there, as the burnt gas has to leave before fresh air comes.
 */
function slide(before: Selection['angles'], turn: number, shut: boolean): Selection['angles'] {
  const { crankshaft = NaN } = before;
  const after: Record<string, number> = { crankshaft: crankshaft + turn };
  for (const cylinder of SHUT_OFF) {
    const [exhaust, inlet] = [grooveOf('exhaust', cylinder), grooveOf('inlet', cylinder)];
    const angle = cylinderAngle(cylinder, crankshaft);
    const exhaustTurned = turnGroove(before[exhaust] ?? NaN, angle - OPENINGS.exhaust, turn, shut);
    after[exhaust] = exhaustTurned;
    after[inlet] = turnGroove(before[inlet] ?? NaN, angle - OPENINGS.inlet, turn, slidAside(exhaustTurned) === 1);
  }
  return after;
}

/**
 * How far a groove has turned around its pin once the crankshaft has turned a little more. The groove passes the pin
 * just before its valves open. The pin only enters at an end of the groove, and only leaves at an end too: the cams are
 * never left halfway when a lobe comes.
 * @param sinceOpening the angle of the crankshaft since these valves started to open
 */
function turnGroove(turned: number, sinceOpening: number, turn: number, shut: boolean): number {
  // From 0 when the groove reaches the pin to its length when it leaves it, at the nearest passage
  const start = wrapAngle(sinceOpening + GROOVE / 2, FOUR_STROKES) + GROOVE / 2;
  const end = start + turn;
  const inside = Math.min(GROOVE, Math.max(0, end)) - Math.min(GROOVE, Math.max(0, start));
  const resting = Math.abs(wrapAngle(turned, GROOVE)) < NOTHING;
  if (!resting) return snap(turned + inside);
  const entered = turn > 0 ? start < NOTHING : start > GROOVE - NOTHING;
  return entered && (slidAside(turned) === 1) !== shut ? snap(turned + inside) : turned;
}

/** Puts a groove exactly at its end when it is there but for the rounding. */
function snap(turned: number): number {
  const left = wrapAngle(turned, GROOVE);
  return Math.abs(left) < NOTHING ? turned - left : turned;
}

/** From 0 when the lobes are above their valves to 1 when the round tracks are. The next groove brings them back. */
function slidAside(turned: number): number {
  const share = Math.abs(wrapAngle(turned, 2 * GROOVE)) / GROOVE;
  return share < NOTHING ? 0 : Math.min(1, share);
}

/** The part of a passage during which a pin goes down in its groove, then up again. The cams hardly slide meanwhile. */
const PIN_MOVES = 0.12;

/** How far the two pins above these cams reach into their groove, from 0 to 1. Each one only pushes one way. */
export function pinReach(kind: ValveKind, cylinder: number, { driveAngle, selection }: MachineState): PinReach {
  const { angles } = selection ?? settle(selector, driveAngle);
  // Up to a groove when the cams are pushed aside, from minus a groove when they are pushed back
  const turned = wrapAngle(angles[grooveOf(kind, cylinder)] ?? 0, 2 * GROOVE) / GROOVE;
  const reach = Math.max(0, Math.min(1, Math.abs(turned) / PIN_MOVES, (1 - Math.abs(turned)) / PIN_MOVES));
  return turned > 0 ? { aside: reach, back: 0 } : { aside: 0, back: reach };
}
interface PinReach {
  aside: number;
  back: number;
}

/**
 * Where the pin is around the cams at each moment of a passage, from 0 to 1, in radians from the peak of their lobes.
 * The lobes come after the groove: this one ends where the valves start to open.
 */
export function grooveAngle(progress: number): number {
  const openings = VALVE_KINDS.map((kind) => (LOBES[kind].peak - OPENINGS[kind]) / 2);
  return Math.max(...openings) / 2 + Math.min(...openings) / 2 + ((1 - progress) * GROOVE) / 2;
}

/** How far the cams have slid then, from 0 to 1. */
export function slideInGroove(progress: number): number {
  return doneAt([0, 1], progress);
}

/** How far these cams have slid along their shaft, from 0 to 1, without a jolt at either end. */
export function camSlide(kind: ValveKind, cylinder: number, state: MachineState): number {
  const { selection = settle(selector, state.driveAngle) } = state;
  return slideInGroove(slidAside(selection.angles[grooveOf(kind, cylinder)] ?? 0));
}

/** How far the two valves of this kind are open, in millimetres. */
export function valveLift(kind: ValveKind, cylinder: number, state: MachineState): number {
  if (camSlide(kind, cylinder, state) > 0) return 0;
  return followerLift(LOBES[kind], cylinderAngle(cylinder, state.driveAngle));
}

/**
 * What a cylinder does. Shut off, its piston still goes up and down, on burnt gas that is locked in: only an open
 * exhaust valve lets it out, and nothing burns before the inlet valves have opened again.
 */
export function strokeOf(cylinder: number, state: MachineState): Stroke | 'sealed' {
  const stroke = strokeAt(cylinderAngle(cylinder, state.driveAngle));
  const kind = stroke === 'exhaust' ? 'exhaust' : 'inlet';
  return camSlide(kind, cylinder, state) > 1 / 2 ? 'sealed' : stroke;
}
