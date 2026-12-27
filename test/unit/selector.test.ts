import { expect, test } from 'vitest';
import { engage, settle, turnBy, type Passage, type Selection, type Selector } from '../../src/core/selector.ts';

const RATIOS = new Map([['off', 0], ['slow', 0.25], ['fast', 0.5], ['back', -0.25]]);
const TURN = 2 * Math.PI;

function ratio({ from, to, progress }: Passage): number {
  const [before, after] = [RATIOS.get(from) ?? NaN, RATIOS.get(to) ?? NaN];
  return before + (after - before) * progress;
}

/** The input lets go of the drive while the setting changes, as with a clutch. The output follows the setting. */
const selector: Selector = {
  settings: ['off', 'slow', 'fast', 'back'],
  passageAngle: 2 * TURN,
  ratiosAt: (passage) => ({ input: Math.abs(1 - 2 * passage.progress), output: ratio(passage) }),
};

test('a machine opens on its first setting, which may drive nothing', () => {
  expect(settle(selector, TURN)).toEqual({ from: 'off', to: 'off', progress: 1, angles: { input: TURN, output: 0 } });
});

test('a settled machine is where its setting alone would have brought it', () => {
  expect(settle(selector, 3 * TURN, 'slow').angles.output).toBeCloseTo(0.75 * TURN, 9);
  expect(turnBy(selector, settle(selector, TURN, 'slow'), 2 * TURN).angles.output).toBeCloseTo(0.75 * TURN, 9);
  expect(turnBy(selector, settle(selector, TURN, 'back'), TURN).angles.output).toBeCloseTo(-0.5 * TURN, 9);
});

test('a setting takes the angle that the machine gives it', () => {
  const engaging = engage(settle(selector, 0, 'slow'), 'fast');

  expect(turnBy(selector, engaging, TURN).progress).toBeCloseTo(0.5, 9);
  expect(turnBy(selector, engaging, 3 * TURN).progress).toBe(1);
});

/** Chosen after this many turns, some of them while the setting before is still on its way. */
const CHOICES = new Map([[0.3, 'slow'], [1.1, 'fast'], [3.5, 'back'], [4.2, 'off'], [4.3, 'fast']]);

test('no angle ever jumps, whatever the moment of the choice', () => {
  const step = TURN / 100;
  let selection: Selection = settle(selector, 0);

  for (let i = 0; i < 800; i++) {
    const choice = CHOICES.get(i / 100);
    const before = choice === undefined ? selection : engage(selection, choice);
    selection = turnBy(selector, before, step);
    // No ratio goes past 1, so nothing turns further than the drive
    for (const [name, angle] of Object.entries(selection.angles)) {
      expect(Math.abs(angle - (before.angles[name] ?? NaN))).toBeLessThanOrEqual(step + 1e-9);
    }
  }

  expect(selection).toMatchObject({ from: 'off', to: 'fast', progress: 1 });
});
