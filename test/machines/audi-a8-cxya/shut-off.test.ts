import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { FOUR_STROKES } from '../../../src/core/mechanisms/four-stroke.ts';
import { engage, settle, turnBy } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import { pistonPinHeight } from '../../../src/machines/audi-a8-cxya/motion.ts';
import { camSlide, selector, strokeOf, valveLift } from '../../../src/machines/audi-a8-cxya/shut-off.ts';

const CYLINDERS = [1, 2, 3, 4, 5, 6, 7, 8];
const SHUT_OFF = [2, 3, 5, 8];
const KINDS = ['exhaust', 'inlet'] as const;
const DEGREE = toRadians(1);

function running(setting: string, driveAngle: number): MachineState {
  return { driveAngle, selection: settle(selector, driveAngle, setting) };
}

function after({ driveAngle, selection = settle(selector, driveAngle) }: MachineState, turn: number): MachineState {
  return { driveAngle: driveAngle + turn, selection: turnBy(selector, selection, turn) };
}

/** Every degree of a change of mode chosen at this angle, and of a cycle after it. */
function change(from: string, to: string, start: number, step = DEGREE): MachineState[] {
  const chosen = { driveAngle: start, selection: engage(settle(selector, start, from), to) };
  const steps = Math.ceil((selector.passageAngle + FOUR_STROKES) / Math.abs(step));
  const moments: MachineState[] = [chosen];
  for (let i = 0; i < steps; i++) moments.push(after(moments.at(-1) ?? chosen, step));
  return moments;
}

function burning(state: MachineState): number[] {
  return CYLINDERS.filter((cylinder) => strokeOf(cylinder, state) === 'power');
}

/** Which cylinder fires at which angle, over two turns. */
function firings(setting: string): [degrees: number, cylinder: number][] {
  return Array.from({ length: 720 }, (_, degrees) => degrees).flatMap((degrees) => {
    const before = burning(running(setting, toRadians(degrees - 0.5)));
    return burning(running(setting, toRadians(degrees + 0.5)))
      .filter((cylinder) => !before.includes(cylinder))
      .map((cylinder): [number, number] => [degrees, cylinder]);
  });
}

test('on eight cylinders, one fires at each quarter turn, in the order of the course', () => {
  expect(selector.settings[0]).toBe('eight');
  expect(firings('eight')).toEqual([[0, 1], [90, 3], [180, 7], [270, 2], [360, 6], [450, 5], [540, 4], [630, 8]]);
});

test('on four cylinders, one fires at each half turn, in the order of the course', () => {
  expect(firings('four')).toEqual([[0, 1], [180, 7], [360, 6], [540, 4]]);
});

describe('the valves', () => {
  /** By hand, for cylinder 1: exhaust from 180 - 62 to 360 + 5 degrees, inlet from 360 + 5 to 540 + 67. */
  test.each([['exhaust', 118, 365], ['inlet', 365, 607]] as const)('%s open from %s to %s degrees', (kind, opens, closes) => {
    const lifts = [opens - 1, opens + 4, (opens + closes) / 2, closes - 4, closes + 1].map((degrees) => (
      valveLift(kind, 1, running('eight', toRadians(degrees)))));

    expect(lifts.map((lift) => lift > 0)).toEqual([false, true, true, true, false]);
    expect(lifts[2]).toBeCloseTo(10, 9);
  });

  test.each(CYLINDERS)('of cylinder %s stay away from its piston and from each other', (cylinder) => {
    for (let degrees = 0; degrees < 720; degrees++) {
      const state = running('eight', toRadians(degrees));
      const [exhaust, inlet] = [valveLift('exhaust', cylinder, state), valveLift('inlet', cylinder, state)];
      // A gas squeezed 11 times leaves 86 / 10 mm above a flat piston at its highest
      const room = 8.6 + 43 + 155 - pistonPinHeight(cylinder, state.driveAngle);

      expect(Math.min(exhaust, inlet)).toBe(0);
      expect(Math.max(exhaust, inlet)).toBeLessThan(room);
    }
  });

  test('of cylinders 2, 3, 5 and 8 stay shut on four cylinders, the others work as before', () => {
    for (let degrees = 0; degrees < 720; degrees++) {
      const [eight, four] = [running('eight', toRadians(degrees)), running('four', toRadians(degrees))];
      for (const cylinder of CYLINDERS) {
        const lifts = KINDS.map((kind) => valveLift(kind, cylinder, four));

        expect(lifts).toEqual(SHUT_OFF.includes(cylinder)
          ? [0, 0]
          : KINDS.map((kind) => valveLift(kind, cylinder, eight)));
      }
    }
  });
});

const EVERY_30_DEGREES = Array.from({ length: 24 }, (_, i) => toRadians(i * 30 + 7));

describe.each([['eight', 'four'], ['four', 'eight']] as const)('from %s to %s cylinders', (from, to) => {
  test('all is done within the time of the change, whenever it starts', () => {
    for (const start of EVERY_30_DEGREES) {
      const chosen = { driveAngle: start, selection: engage(settle(selector, start, from), to) };
      const done = after(chosen, selector.passageAngle);

      expect(done.selection).toMatchObject({ from: to, to, progress: 1 });
      expect(SHUT_OFF.flatMap((cylinder) => KINDS.map((kind) => camSlide(kind, cylinder, done))))
        .toEqual(Array.from({ length: 8 }, () => (to === 'four' ? 1 : 0)));
    }
  });

  test('no valve and no cam jumps, and no cam moves under an open valve', () => {
    for (const start of EVERY_30_DEGREES) {
      expect(jolts(change(from, to, start))).toSatisfy(areSmooth);
    }
  });

  test('the cams of the exhaust go first: the burnt gas is locked in, then let out before fresh air comes', () => {
    const passage = to === 'four' ? 'power > sealed' : 'sealed > exhaust';
    const usual = ['compression > power', 'power > exhaust', 'exhaust > intake', 'intake > compression'];

    for (const start of EVERY_30_DEGREES) {
      const moments = change(from, to, start);
      const unusual = SHUT_OFF.map((cylinder) => (
        passagesOf(cylinder, moments).filter((passage) => !usual.includes(passage))));

      expect(unusual).toEqual(SHUT_OFF.map(() => [passage]));
    }
  });
});

/** How a cylinder goes from one stroke to the next. */
function passagesOf(cylinder: number, moments: readonly MachineState[]): string[] {
  const strokes = moments.map((state) => strokeOf(cylinder, state));
  return strokes.slice(1).flatMap((stroke, i) => {
    const before = strokes[i] ?? stroke;
    return stroke === before ? [] : [`${before} > ${stroke}`];
  });
}

const VALVES = CYLINDERS.flatMap((cylinder) => KINDS.map((kind) => ({ kind, cylinder })));
interface Jolts {
  lift: number;
  slide: number;
  underOpenValve: number;
}

/** The steepest a valve moves is well under 0.2 mm per degree, and a cam takes 90 degrees to slide. */
function areSmooth({ lift, slide, underOpenValve }: Jolts): boolean {
  return lift > 0.05 && lift < 0.2 && slide > 0.01 && slide < 0.02 && underOpenValve < 0.005;
}

/** The largest step of a valve, that of a cam, and how far a valve is open at most while its cam slides. */
function jolts(moments: readonly MachineState[]): Jolts {
  const steps = moments.slice(1).flatMap((state, i) => VALVES.map(({ kind, cylinder }) => {
    const before = moments[i] ?? state;
    const slide = Math.abs(camSlide(kind, cylinder, state) - camSlide(kind, cylinder, before));
    const lifts = [valveLift(kind, cylinder, before), valveLift(kind, cylinder, state)] as const;
    return { slide, lift: Math.abs(lifts[1] - lifts[0]), underOpenValve: slide > 0 ? Math.max(...lifts) : 0 };
  }));
  return {
    lift: Math.max(...steps.map(({ lift }) => lift)),
    slide: Math.max(...steps.map(({ slide }) => slide)),
    underOpenValve: Math.max(...steps.map(({ underOpenValve }) => underOpenValve)),
  };
}

/** A visitor who drags the angle back and forth, and changes their mind on the way. */
test('nothing jumps for a visitor who goes back and forth', () => {
  let state = running('eight', 1);
  const moments = [state];
  for (let i = 0; i < 6000; i++) {
    // Runs of uneven lengths, in both directions, that end up going forwards
    const turn = Math.sin(i / 37) + Math.sin(i / 91) > -0.3 ? DEGREE : -DEGREE;
    if (i % 431 === 0) {
      const { selection = settle(selector, state.driveAngle) } = state;
      state = { ...state, selection: engage(selection, selection.to === 'four' ? 'eight' : 'four') };
    }
    state = after(state, turn);
    moments.push(state);
  }

  expect(jolts(moments)).toSatisfy(areSmooth);
});

test('the machine is back where it was after two turns, in both modes', () => {
  for (const setting of selector.settings) {
    const [now, later] = [1, 1 + FOUR_STROKES].map((angle) => {
      const state = running(setting, angle);
      return VALVES.map(({ kind, cylinder }) => (
        `${strokeOf(cylinder, state)} ${valveLift(kind, cylinder, state).toFixed(9)}`));
    });

    expect(now).toHaveLength(16);
    expect(later).toEqual(now);
  }
});
