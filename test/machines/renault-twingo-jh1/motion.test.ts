import { describe, expect, test } from 'vitest';
import { GEARS, turnsIn } from '../../../src/machines/renault-twingo-jh1/gears.ts';
import {
  differentialAngle,
  misalignment,
  settle,
  shiftTo,
  turnBy,
  type Shafts,
} from '../../../src/machines/renault-twingo-jh1/motion.ts';
import { SHIFT_ANGLE, STAGES } from '../../../src/machines/renault-twingo-jh1/shift.ts';

const TURN = 2 * Math.PI;
const DRIVING = GEARS.filter((gear) => gear !== 'neutral');
const SHIFTS = GEARS.flatMap((from) => GEARS.filter((to) => to !== from).map((to) => [from, to] as const));
/** Enough for a change of gear, and some more. */
const STEPS = 1500;
const STEP = (1.25 * SHIFT_ANGLE) / STEPS;

/** Every moment of a change of gear, from an angle where no tooth faces a gap. */
function course(from: Shafts['from'], to: Shafts['to']): Shafts[] {
  const moments = [shiftTo(to, settle(from, 1.234))];
  for (let i = 0; i < STEPS; i++) moments.push(turnBy(STEP, moments.at(-1) ?? settle(from, 0)));
  return moments;
}

function speeds(course: readonly Shafts[], shaft: 'primary' | 'secondary'): number[] {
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
  const { secondary } = turnBy(ratio * TURN, settle(gear, 0));

  expect(differentialAngle(secondary)).toBeCloseTo(TURN, 9);
});

test('nothing drives the car in neutral', () => {
  expect(turnBy(TURN, settle('neutral', 0)).secondary).toBeCloseTo(0, 12);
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
    const { primary, secondary } = turnBy(STEP * STEPS, moments[0] ?? settle(from, 0));

    expect(secondary).toBeCloseTo(moments.at(-1)?.secondary ?? NaN, 6);
    expect(to === 'neutral' ? 0 : misalignment({ to, primary, secondary })).toBeCloseTo(0, 6);
  });
});

describe.each(SHIFTS.filter(([, to]) => to !== 'neutral'))('from %s to %s', (from, to) => {
  const engaging = course(from, to).filter(({ progress }) => progress >= STAGES.engage[0]);

  test('the sleeve only enters teeth that face it, and that stay there', () => {
    for (const moment of engaging) expect(misalignment(moment)).toBeCloseTo(0, 6);
  });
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
