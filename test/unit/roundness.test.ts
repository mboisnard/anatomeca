import { expect, test } from 'vitest';
import { sidesOf } from '../../src/modelling/solid.ts';

/** Between a circle and the middle of a side. */
function gap(radius: number, sides: number): number {
  return radius * (1 - Math.cos(Math.PI / sides));
}

test.each([1, 7, 17, 30])('a circle of %i mm stays within 0.05 mm of the true one, without a side too many', (radius) => {
  expect(gap(radius, sidesOf(radius))).toBeLessThanOrEqual(0.05);
  expect(gap(radius, sidesOf(radius) - 4)).toBeGreaterThan(0.05);
});

test('a tiny circle still looks round, and a wide one stays light', () => {
  expect(sidesOf(0.01)).toBe(8);
  expect(sidesOf(500)).toBe(60);
});
