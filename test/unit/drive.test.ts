import { expect, test } from 'vitest';
import { turnsPerSecond } from '../../src/ui/machine/stage/use-drive.ts';

test('the speed goes from one turn in 50 seconds to four turns per second', () => {
  expect(turnsPerSecond(0)).toBeCloseTo(1 / 50, 9);
  expect(turnsPerSecond(1)).toBeCloseTo(4, 9);
});

test('the same step of the slider always multiplies the speed by the same number', () => {
  const steps = [0, 0.25, 0.5, 0.75].map((speed) => turnsPerSecond(speed + 0.25) / turnsPerSecond(speed));

  for (const step of steps) expect(step).toBeCloseTo(steps[0] ?? NaN, 9);
});
