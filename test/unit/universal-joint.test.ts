import { expect, test } from 'vitest';
import { toRadians } from '../../src/core/angle.ts';
import { drivenPin, speedRatio } from '../../src/core/mechanisms/universal-joint.ts';
import { cross, dot, type Vector } from '../../src/core/vector.ts';

const BEND = toRadians(30);
const EVERY_5_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 5));

function drivingPin(angle: number): Vector {
  return [0, Math.cos(angle), Math.sin(angle)];
}

/** How far a pin has turned around its shaft between two moments. */
function turnBetween(shaft: Vector, before: Vector, after: Vector): number {
  return Math.atan2(dot(cross(before, after), shaft), dot(before, after));
}

test('at 30° and 1,000 rpm, the driven shaft goes from 866 to 1,155 rpm (TM 9-8000, p. 28-2)', () => {
  const speeds = EVERY_5_DEGREES.map((angle) => 1000 * speedRatio(BEND, angle));

  expect(Math.round(Math.min(...speeds))).toBe(866);
  expect(Math.round(Math.max(...speeds))).toBe(1155);
});

test.each([
  [8, 2],
  [10, 3],
  [15, 6.9],
  [20, 12.4],
  [25, 19.7],
  [30, 28.9],
  [40, 54],
])('at %s°, the speed varies by %s%% (TM 9-8000, table of fig. 28-3, p. 28-3)', (degrees, percent) => {
  const bend = toRadians(degrees);
  const variation = 100 * (speedRatio(bend, 0) - speedRatio(bend, Math.PI / 2));

  // The table rounds, and is a little off itself
  expect(Math.abs(variation - percent)).toBeLessThan(1.2);
});

test('the speed is the one at which the cross really turns the driven fork', () => {
  const shaft: Vector = [Math.cos(BEND), -Math.sin(BEND), 0];
  const step = 1e-5;

  for (const angle of EVERY_5_DEGREES) {
    const before = drivenPin(shaft, drivingPin(angle - step));
    const after = drivenPin(shaft, drivingPin(angle + step));

    expect(turnBetween(shaft, before, after) / (2 * step)).toBeCloseTo(speedRatio(BEND, angle), 4);
  }
});
