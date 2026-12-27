import { expect, test } from 'vitest';
import { angleToSettle, engage, settle, turnBy, type Selection, type Selector } from '../../src/core/selector.ts';

const RATIOS = new Map([['off', 0], ['slow', 0.25], ['fast', 0.5], ['back', -0.25]]);
const TURN = 2 * Math.PI;

function ratio(setting: string): number {
  return RATIOS.get(setting) ?? NaN;
}

/** The driven side takes the mean of two speeds during a passage. */
const selector: Selector = {
  settings: ['off', 'slow', 'fast', 'back'],
  passageAngle: 2 * TURN,
  anglesIn: (setting, driveAngle) => ({ driven: driveAngle * ratio(setting) }),
  anglesAfter: (turn, { from, to, angles: { driven = NaN } }) => ({
    driven: driven + (turn * (ratio(from) + ratio(to))) / 2,
  }),
};

test('a machine opens on its first setting, which may drive nothing', () => {
  expect(settle(selector, TURN)).toEqual({ from: 'off', to: 'off', progress: 1, angles: { driven: 0 } });
});

test('a settled machine is where its setting alone would have brought it', () => {
  expect(turnBy(selector, settle(selector, TURN, 'slow'), 2 * TURN).angles.driven).toBeCloseTo(0.75 * TURN, 9);
  expect(turnBy(selector, settle(selector, TURN, 'back'), -3 * TURN).angles.driven).toBeCloseTo(0.5 * TURN, 9);
});

test('a setting takes the angle that the machine gives it, then what is left of the turn is for the new one', () => {
  const leaving = engage(settle(selector, 0, 'slow'), 'fast');

  expect(turnBy(selector, leaving, TURN)).toMatchObject({ from: 'slow', to: 'fast', progress: 0.5 });
  const arrived = turnBy(selector, leaving, 3 * TURN);
  expect(arrived).toMatchObject({ from: 'fast', to: 'fast', progress: 1 });
  expect(arrived.angles.driven).toBeCloseTo((2 * 0.375 + 0.5) * TURN, 9);
});

test('a setting chosen on the way waits for the end of the passage, and the last choice wins', () => {
  const halfway = turnBy(selector, engage(settle(selector, 0, 'slow'), 'fast'), TURN);
  const waiting = engage(engage(halfway, 'off'), 'back');

  expect(waiting).toEqual({ ...halfway, next: 'back' });
  expect(angleToSettle(selector, waiting)).toBeCloseTo(3 * TURN, 9);
  expect(turnBy(selector, waiting, 2 * TURN)).toMatchObject({ from: 'fast', to: 'back', progress: 0.5 });
  expect(turnBy(selector, waiting, 3 * TURN)).toMatchObject({ from: 'back', to: 'back', progress: 1 });
  expect(engage(waiting, 'fast')).toEqual(halfway);
});

/** Chosen after this many turns, some of them while the setting before is still on its way. */
const CHOICES = new Map([[0.3, 'slow'], [1.1, 'fast'], [5.5, 'back'], [7.6, 'off'], [7.7, 'fast']]);

test('no angle ever jumps, whatever the moment of the choice', () => {
  const step = TURN / 100;
  let selection: Selection = settle(selector, 0);

  for (let i = 0; i < 1500; i++) {
    const choice = CHOICES.get(i / 100);
    const before = choice === undefined ? selection : engage(selection, choice);
    selection = turnBy(selector, before, step);
    // No ratio goes past one half
    expect(Math.abs((selection.angles.driven ?? NaN) - (before.angles.driven ?? NaN))).toBeLessThan(step * 0.51);
  }

  expect(selection).toMatchObject({ from: 'fast', to: 'fast', progress: 1 });
});
