import { describe, expect, test } from 'vitest';
import { engage, settle, turnBy, type Selection } from '../../../src/core/selector.ts';
import { GEARS, turnsIn, type Gear } from '../../../src/machines/renault-twingo-jh1/gears.ts';
import {
  differentialAngle,
  engagement,
  misalignment,
  selector,
  shiftAt,
  type Shafts,
  type Shift,
} from '../../../src/machines/renault-twingo-jh1/motion.ts';
import { SHIFT_ANGLE, STAGES } from '../../../src/machines/renault-twingo-jh1/shift.ts';

const TURN = 2 * Math.PI;
const DRIVING = GEARS.filter((gear) => gear !== 'neutral');
const SHIFTS = GEARS.flatMap((from) => GEARS.filter((to) => to !== from).map((to) => [from, to] as const));
/** Enough for a change of gear, and some more. */
const STEPS = 1500;
const STEP = (1.25 * SHIFT_ANGLE) / STEPS;

type Moment = Shift & Shafts;

/** From an angle where no tooth faces a gap. */
function leaving(from: Gear, to: Gear): Selection {
  return engage(settle(selector, 1.234, from), to);
}

/** The clutch has turned by more than its own angle says once a gear has changed: only the selection knows. */
function read(selection: Selection): Moment {
  return shiftAt({ driveAngle: 0, selection });
}

/** Every moment of a change of gear. */
function course(from: Gear, to: Gear): Moment[] {
  let selection = leaving(from, to);
  const moments = [read(selection)];
  for (let i = 0; i < STEPS; i++) {
    selection = turnBy(selector, selection, STEP);
    moments.push(read(selection));
  }
  return moments;
}

function speeds(course: readonly Moment[], shaft: 'primary' | 'secondary'): number[] {
  return course.slice(1).map((moment, i) => (moment[shaft] - (course[i]?.[shaft] ?? 0)) / STEP);
}

/** Turns of the clutch for one turn of the wheels of the car. */
test.each([
  ['first', (37 / 11) * (56 / 15)],
  ['second', (41 / 22) * (56 / 15)],
  ['third', (37 / 28) * (56 / 15)],
  ['fourth', (29 / 30) * (56 / 15)],
  ['fifth', (31 / 41) * (56 / 15)],
  ['reverse', -(39 / 11) * (56 / 15)],
] as const)('the wheels of the car turn as the teeth say in %s', (gear, ratio) => {
  const { secondary } = read(turnBy(selector, settle(selector, 0, gear), ratio * TURN));

  expect(differentialAngle(secondary)).toBeCloseTo(TURN, 9);
});

test('nothing drives the car in neutral', () => {
  expect(read(turnBy(selector, settle(selector, 0, 'neutral'), TURN)).secondary).toBeCloseTo(0, 12);
});

describe.each(SHIFTS)('from %s to %s', (from, to) => {
  const moments = course(from, to);

  test('the output neither jumps nor jolts', () => {
    const output = speeds(moments, 'secondary');
    const jolts = output.slice(1).map((speed, i) => Math.abs(speed - (output[i] ?? 0)));

    expect(output[0]).toBeCloseTo(turnsIn(from), 6);
    expect(output.at(-1)).toBeCloseTo(turnsIn(to), 6);
    expect(Math.max(...jolts)).toBeLessThan(0.02);
  });

  test('the clutch closes on shafts that turn as the new gear asks', () => {
    expect(speeds(moments, 'primary').at(-1)).toBeCloseTo(1, 6);
  });

  test('the same change in one go ends at the same place', () => {
    const { primary, secondary } = read(turnBy(selector, leaving(from, to), STEP * STEPS));

    expect(secondary).toBeCloseTo(moments.at(-1)?.secondary ?? NaN, 6);
    expect(to === 'neutral' ? 0 : misalignment({ to, primary, secondary })).toBeCloseTo(0, 6);
  });
});

describe.each(SHIFTS.filter(([, to]) => to !== 'neutral'))('from %s to %s', (from, to) => {
  const engaging = course(from, to).filter(({ progress }) => progress >= STAGES.engage[0]);

  test('the sleeve only enters teeth that face it, and that stay there', () => {
    expect(engaging.length).toBeGreaterThan(0);
    for (const moment of engaging) expect(misalignment(moment)).toBeCloseTo(0, 6);
  });
});

/** What the ring stops is short of the teeth of the wheel, which start after a third of the way. */
test.each(DRIVING.filter((gear) => gear !== 'reverse'))('the ring holds the sleeve of %s until the speeds match', (gear) => {
  const moments = course(gear === 'second' ? 'third' : 'second', gear);
  const rubbing = moments.filter(({ progress }) => progress >= STAGES.approach[1] && progress <= STAGES.align[1]);

  expect(rubbing.length).toBeGreaterThan(0);
  for (const moment of rubbing) expect(engagement(gear, moment)).toBeLessThan(1 / 3);
  expect(engagement(gear, moments.at(-1) ?? { from: gear, to: gear, progress: 0 })).toBe(1);
});

test.each(DRIVING.filter((gear) => gear !== 'reverse'))('the car keeps its speed until %s is engaged', (gear) => {
  const moments = course('second', gear === 'second' ? 'third' : gear);
  const output = speeds(moments.filter(({ progress }) => progress <= STAGES.engage[1]), 'secondary');

  for (const speed of output) expect(speed).toBeCloseTo(turnsIn('second'), 6);
});

test('the car stands still while reverse engages', () => {
  const moments = course('first', 'reverse').filter(({ progress }) => (
    progress >= STAGES.engage[0] && progress <= STAGES.engage[1]));

  for (const shaft of ['primary', 'secondary'] as const) {
    for (const speed of speeds(moments, shaft)) expect(speed).toBeCloseTo(0, 6);
  }
});
