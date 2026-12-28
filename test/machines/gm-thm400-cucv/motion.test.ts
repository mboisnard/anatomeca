import { describe, expect, test } from 'vitest';
import { engage, settle, turnBy, type Selection } from '../../../src/core/selector.ts';
import { facts } from '../../../src/machines/gm-thm400-cucv/facts.ts';
import { GEARS, type Gear } from '../../../src/machines/gm-thm400-cucv/gears.ts';
import {
  applied,
  ELEMENTS,
  selector,
  shiftOf,
  turnsAt,
  type Element,
  type Turns,
} from '../../../src/machines/gm-thm400-cucv/motion.ts';
import { SHIFT_ANGLE } from '../../../src/machines/gm-thm400-cucv/shift.ts';

const FORWARD = ['first', 'second', 'third'] as const;
const SHIFTS = GEARS.flatMap((from) => GEARS.filter((to) => to !== from).map((to) => [from, to] as const));
const POWER_SHIFTS = FORWARD.flatMap((from) => FORWARD.filter((to) => to !== from).map((to) => [from, to] as const));
const STANDING_SHIFTS = SHIFTS.filter((shift) => shift.some((gear) => gear === 'neutral' || gear === 'reverse'));
/** Enough for a change of gear, and some more. */
const STEPS = 1500;
const STEP = (1.25 * SHIFT_ANGLE) / STEPS;
/** A turn that rounding leaves, for one turn of the engine. */
const NOTHING = 1e-6;

interface Moment {
  before: Selection;
  selection: Selection;
  /** From one to the other, turns of each member for one turn of the engine. */
  speeds: Turns;
}

function speedsBetween(before: Selection, after: Selection): Turns {
  const [start, end] = [turnsAt({ driveAngle: 0, selection: before }), turnsAt({ driveAngle: 0, selection: after })];
  return {
    turbine: (end.turbine - start.turbine) / STEP,
    stator: (end.stator - start.stator) / STEP,
    sun: (end.sun - start.sun) / STEP,
    drivenRing: (end.drivenRing - start.drivenRing) / STEP,
    outerRace: (end.outerRace - start.outerRace) / STEP,
    output: (end.output - start.output) / STEP,
    reactionCarrier: (end.reactionCarrier - start.reactionCarrier) / STEP,
  };
}

function leaving(from: Gear, to: Gear): Selection {
  return engage(settle(selector, 1.234, from), to);
}

/** Every moment of a change of gear. */
function course(from: Gear, to: Gear): Moment[] {
  const moments: Moment[] = [];
  let selection = leaving(from, to);
  for (let i = 0; i < STEPS; i++) {
    const after = turnBy(selector, selection, STEP);
    moments.push({ before: selection, selection: after, speeds: speedsBetween(selection, after) });
    selection = after;
  }
  return moments;
}

function speedsIn(gear: Gear): Turns {
  const selection = settle(selector, 0, gear);
  return speedsBetween(selection, turnBy(selector, selection, STEP));
}

/** All along a moment. */
function grips(element: Element, { before, selection }: Moment): boolean {
  return [before, selection].every((end) => applied(element, shiftOf(end)) === 1);
}

/** How fast one side of a clutch or of a band turns on the other. */
function slip(element: Element, speeds: Turns): number {
  switch (element) {
    case 'forwardClutch': return speeds.turbine - speeds.drivenRing;
    case 'directClutch': return speeds.turbine - speeds.sun;
    case 'intermediateClutch': return speeds.outerRace;
    case 'rearBand': return speeds.reactionCarrier;
  }
}

test.each([
  ['first', facts.firstRatio.value],
  ['second', facts.secondRatio.value],
  ['third', facts.thirdRatio.value],
  ['reverse', -facts.reverseRatio.value],
] as const)('the teeth give the ratio that the Army publishes in %s', (gear, published) => {
  const { turbine, output } = speedsIn(gear);

  expect(turbine / output).toBeCloseTo(published, 2);
});

test('nothing drives the truck in neutral', () => {
  const { turbine, output } = speedsIn('neutral');

  expect(turbine).toBeGreaterThan(0);
  expect(output).toBeCloseTo(0, 9);
});

/**
 * Patent US 3,321,056, columns 5 and 6. It also puts the front band on in second gear. The manuals of the gearbox that
 * was built only blame that band when a lower range does not hold the truck back: it is left out.
 */
test.each([
  ['neutral', []],
  ['first', ['forwardClutch']],
  ['second', ['forwardClutch', 'intermediateClutch']],
  ['third', ['forwardClutch', 'intermediateClutch', 'directClutch']],
  ['reverse', ['directClutch', 'rearBand']],
] as const)('%s takes the clutches and the rear band that the patent says', (gear, expected) => {
  const shift = shiftOf(settle(selector, 0, gear));

  expect(ELEMENTS.filter((element) => applied(element, shift) === 1)).toEqual(expected);
});

test.each(GEARS)('what is engaged in %s holds its two sides together', (gear) => {
  const selection = settle(selector, 0, gear);

  for (const element of ELEMENTS.filter((candidate) => applied(candidate, shiftOf(selection)) === 1)) {
    expect(slip(element, speedsIn(gear))).toBeCloseTo(0, 9);
  }
});

/** It is what makes the ratio: without it, the wheels would turn and the truck would not move. */
test('the low one-way clutch holds in first, the intermediate one in second, none in third', () => {
  const [first, second, third] = [speedsIn('first'), speedsIn('second'), speedsIn('third')];

  expect(first.reactionCarrier).toBeCloseTo(0, 9);
  expect(second.reactionCarrier).toBeGreaterThan(0.1);
  expect(second.sun).toBeCloseTo(second.outerRace, 9);
  expect(third.sun - third.outerRace).toBeGreaterThan(0.1);
});

test('the stator is held while the converter multiplies the torque, and turns once the turbine follows', () => {
  expect(speedsIn('first').stator).toBeCloseTo(0, 9);
  expect(speedsIn('third').stator).toBeGreaterThan(0.1);
});

describe.each(SHIFTS)('from %s to %s', (from, to) => {
  const moments = course(from, to);

  test('no member jumps nor jolts', () => {
    for (const member of ['turbine', 'stator', 'sun', 'drivenRing', 'outerRace', 'output', 'reactionCarrier'] as const) {
      const speeds = moments.map((moment) => moment.speeds[member]);
      const jolts = speeds.slice(1).map((speed, i) => Math.abs(speed - (speeds[i] ?? 0)));

      expect(speeds[0]).toBeCloseTo(speedsIn(from)[member], 3);
      expect(speeds.at(-1)).toBeCloseTo(speedsIn(to)[member], 6);
      expect(Math.max(...jolts)).toBeLessThan(0.02);
    }
  });

  test('no one-way clutch ever turns the way it refuses', () => {
    for (const { speeds } of moments) {
      expect(speeds.reactionCarrier).toBeGreaterThan(-NOTHING);
      expect(speeds.sun - speeds.outerRace).toBeGreaterThan(-NOTHING);
      expect(speeds.stator).toBeGreaterThan(-NOTHING);
    }
  });

  test('the same change in one go ends at the same place', () => {
    const end = turnsAt({ driveAngle: 0, selection: turnBy(selector, leaving(from, to), STEP * STEPS) });
    const last = moments.at(-1)?.selection;

    expect(end.output).toBeCloseTo(turnsAt({ driveAngle: 0, selection: last }).output, 6);
    expect(end.sun).toBeCloseTo(turnsAt({ driveAngle: 0, selection: last }).sun, 6);
  });
});

test.each(POWER_SHIFTS)('the output never stops from %s to %s', (from, to) => {
  const slowest = Math.min(speedsIn(from).output, speedsIn(to).output);

  for (const { speeds } of course(from, to)) expect(speeds.output).toBeGreaterThan(slowest - NOTHING);
});

test.each(POWER_SHIFTS)('the forward clutch never lets go from %s to %s', (from, to) => {
  for (const moment of course(from, to)) {
    expect(grips('forwardClutch', moment)).toBe(true);
    expect(moment.speeds.drivenRing).toBeCloseTo(moment.speeds.turbine, 6);
  }
});

test.each(STANDING_SHIFTS)('from %s to %s, nothing grips before the truck stands still', (from, to) => {
  const moments = course(from, to);
  const stopped = moments.findIndex(({ speeds }) => Math.abs(speeds.output) < NOTHING);

  expect(stopped).toBeGreaterThanOrEqual(0);
  for (const { selection } of moments.slice(0, stopped)) {
    const shift = shiftOf(selection);
    for (const element of ELEMENTS.filter((candidate) => applied(candidate, { ...shift, progress: 0 }) === 0)) {
      expect(applied(element, shift)).toBeCloseTo(0, 9);
    }
  }
});

test.each(STANDING_SHIFTS)('from %s to %s, what holds firmly never slips', (from, to) => {
  for (const moment of course(from, to)) {
    for (const element of ELEMENTS.filter((candidate) => grips(candidate, moment))) {
      expect(slip(element, moment.speeds)).toBeCloseTo(0, 6);
    }
  }
});
