import { expect, test } from 'vitest';
import { toRadians } from '../../src/core/angle.ts';
import { drivenPin, speedRatio } from '../../src/core/mechanisms/universal-joint.ts';
import { cross, type Vector } from '../../src/core/vector.ts';

const BEND = toRadians(30);
const EVERY_5_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 5));

function drivingPin(angle: number): Vector {
  return [0, Math.cos(angle), Math.sin(angle)];
}

function dot(a: Vector, b: Vector): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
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

function fluctuation(degrees: number): number {
  return speedRatio(toRadians(degrees), 0) - speedRatio(toRadians(degrees), Math.PI / 2);
}

test('the fluctuation is about 7% at 15° and 30% at 30° (TM 9-8000, p. 28-2)', () => {
  expect(fluctuation(15)).toBeCloseTo(0.07, 2);
  expect(fluctuation(30)).toBeCloseTo(0.3, 1);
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
