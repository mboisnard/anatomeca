import { expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import { outputSpeed, pinsAt, propellerSpeed } from '../../../src/machines/universal-joint-shaft/motion.ts';

const EVERY_10_DEGREES = Array.from({ length: 36 }, (_, i) => i * 10);

test('the output shaft turns exactly as the input shaft, at every moment', () => {
  const start = pinsAt(0).output;
  const phase = toDegrees(Math.atan2(start[2], start[1]));

  for (const degrees of EVERY_10_DEGREES) {
    const [, y, z] = pinsAt(toRadians(degrees)).output;
    const lag = toDegrees(Math.atan2(z, y)) - phase - degrees;

    expect(Math.abs(lag - 360 * Math.round(lag / 360))).toBeLessThan(1e-9);
    expect(outputSpeed(toRadians(degrees))).toBeCloseTo(1000, 9);
  }
});

test('the slanted shaft speeds up twice and slows down twice per turn', () => {
  const speeds = EVERY_10_DEGREES.map((degrees) => propellerSpeed(toRadians(degrees)));
  const peaks = speeds.filter((speed, i) => speed > (speeds.at(i - 1) ?? 0) && speed > (speeds[(i + 1) % 36] ?? 0));

  expect(peaks).toHaveLength(2);
});
