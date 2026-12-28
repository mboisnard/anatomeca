import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import type { Placement } from '../../../src/core/machine.ts';
import { firing, sharedJournals } from '../../../src/machines/audi-a8-cxya/facts.ts';
import { bankLean, bankOf } from '../../../src/machines/audi-a8-cxya/layout.ts';
import {
  camshaftAngle,
  connectingRod,
  intermediateGearAngle,
  oilPumpAngle,
  piston,
  pistonPinHeight,
} from '../../../src/machines/audi-a8-cxya/motion.ts';

const CYLINDERS = [1, 2, 3, 4, 5, 6, 7, 8];
const EVERY_10_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 10 + 5));

/** Seen from the end of the crankshaft: up, then towards cylinders 5 to 8. */
function pointOf({ position: [, y, z] = [NaN, NaN, NaN] }: Placement): readonly [number, number] {
  return [y, z];
}

function distance([y, z]: readonly [number, number], [otherY, otherZ]: readonly [number, number]): number {
  return Math.hypot(otherY - y, otherZ - z);
}

/** Where the journal of a cylinder points when cylinder 1 fires, in degrees from the top towards cylinders 5 to 8. */
function journalAngle(cylinder: number): number {
  const [y, z] = pointOf(connectingRod(cylinder, 0));
  return Math.round(toDegrees(Math.atan2(z, y)) + 360) % 360;
}

/** 43 mm of crank and 155 mm of rod: 198 - √(155² - 43²) = 49.08 mm, by hand. */
test.each([[0, 0], [90, 49.08], [180, 86]])('at %s° the piston is %s mm below its highest point', (degrees, drop) => {
  expect(43 + 155 - pistonPinHeight(1, toRadians(degrees))).toBeCloseTo(drop, 2);
});

test('the offset of the pin, left out, would move a piston by 0.15 mm at the most', () => {
  const [offset, radius, rod] = [0.5, 43, 155];
  const errors = EVERY_10_DEGREES.map((angle) => (
    radius * Math.cos(angle) + Math.sqrt(rod ** 2 - (radius * Math.sin(angle) - offset) ** 2)
    - pistonPinHeight(1, angle)));

  expect(Math.max(...errors.map(Math.abs))).toBeLessThan(0.15);
});

describe('the crankshaft', () => {
  test.each(sharedJournals.points)('holds the rods of cylinders %s and %s on one journal', (right, left) => {
    for (const driveAngle of EVERY_10_DEGREES) {
      const apart = distance(pointOf(connectingRod(right, driveAngle)), pointOf(connectingRod(left, driveAngle)));

      expect(apart).toBeLessThan(1e-9);
    }
  });

  test('is a cross, as on the figure of the course: the middle journals are at right angles to the outer ones', () => {
    expect([1, 2, 3, 4].map(journalAngle)).toEqual([315, 45, 225, 135]);
  });

  /** One fires, the other breathes out: only the camshafts tell them apart. */
  test('brings two pistons to the top at each quarter turn, and the course makes each of them fire once', () => {
    const atTheTop = [0, 90, 180, 270].map((degrees) => CYLINDERS.filter((cylinder) => (
      Math.abs(pistonPinHeight(cylinder, toRadians(degrees)) - 198) < 1e-9)));
    const order = firing.points.map(([cylinder]) => cylinder);

    expect(atTheTop).toEqual([[1, 6], [3, 5], [4, 7], [2, 8]]);
    expect(atTheTop.map((pair) => pair.map((cylinder) => order.indexOf(cylinder) % 4)))
      .toEqual([[0, 0], [1, 1], [2, 2], [3, 3]]);
  });
});

test.each(CYLINDERS)('the rod of cylinder %s reaches its piston, which stays in its bank', (cylinder) => {
  for (const driveAngle of EVERY_10_DEGREES) {
    const rod = connectingRod(cylinder, driveAngle);
    const [y, z] = pointOf(rod);
    const lean = rod.rotation?.angle ?? NaN;
    const pin = pointOf(piston(cylinder, driveAngle));

    expect(distance([y + 155 * Math.cos(lean), z + 155 * Math.sin(lean)], pin)).toBeLessThan(1e-9);
    expect(toDegrees(Math.atan2(pin[1], pin[0]))).toBeCloseTo(cylinder <= 4 ? -45 : 45, 9);
    expect(toDegrees(bankLean(bankOf(cylinder)))).toBeCloseTo(cylinder <= 4 ? -45 : 45, 9);
  }
});

describe('what the crankshaft drives', () => {
  test('the camshafts turn half as fast, against it: their teeth agree with a four-stroke engine', () => {
    expect(camshaftAngle(toRadians(720))).toBeCloseTo(toRadians(-360), 9);
    expect(Math.sign(intermediateGearAngle(1))).toBe(-1);
  });

  test('the oil pump goes the same way, one turn late every 32 turns', () => {
    expect(oilPumpAngle(toRadians(32 * 360))).toBeCloseTo(toRadians(31 * 360), 9);
  });
});
