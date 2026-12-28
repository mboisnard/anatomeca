import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import type { Placement } from '../../../src/core/machine.ts';
import { strokeAt } from '../../../src/core/mechanisms/four-stroke.ts';
import { sharedJournals } from '../../../src/machines/ferrari-308-quattrovalvole/facts.ts';
import { bankLean, bankOf, camshaft, ROWS, valvePoint } from '../../../src/machines/ferrari-308-quattrovalvole/layout.ts';
import {
  camshaftAngle,
  camshaftTurn,
  connectingRod,
  cylinderAngle,
  lobeAngle,
  piston,
  pistonPinHeight,
  valveLift,
} from '../../../src/machines/ferrari-308-quattrovalvole/motion.ts';

const CYLINDERS = [1, 2, 3, 4, 5, 6, 7, 8];
const EVERY_10_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 10 + 5));

/** Seen from the end of the crankshaft: up, then towards cylinders 5 to 8. */
function pointOf({ position: [, y, z] = [NaN, NaN, NaN] }: Placement): readonly [number, number] {
  return [y, z];
}

function distance([y, z]: readonly [number, number], [otherY, otherZ]: readonly [number, number]): number {
  return Math.hypot(otherY - y, otherZ - z);
}

function strokeOf(cylinder: number, driveAngle: number): string {
  return strokeAt(cylinderAngle(cylinder, driveAngle));
}

test('a cylinder fires at each quarter turn, in the order of the manual', () => {
  const starting = [0, 90, 180, 270, 360, 450, 540, 630].map((degrees) => (
    CYLINDERS.filter((cylinder) => (
      strokeOf(cylinder, toRadians(degrees - 1)) === 'compression'
      && strokeOf(cylinder, toRadians(degrees + 1)) === 'power'))));

  expect(starting).toEqual([[1], [5], [3], [7], [4], [8], [2], [6]]);
});

test('one cylinder of each bank pushes at any time', () => {
  for (const driveAngle of EVERY_10_DEGREES) {
    const pushing = CYLINDERS.filter((cylinder) => strokeOf(cylinder, driveAngle) === 'power');

    expect(pushing.map((cylinder) => Math.sign(bankLean(bankOf(cylinder))))).toEqual([-1, 1]);
  }
});

/** 35.5 mm of crank and 137 mm of rod: 172.5 - √(137² - 35.5²) = 40.18 mm, by hand. */
test.each([[0, 0], [90, 40.18], [180, 71]])('at %s° the piston is %s mm below its highest point', (degrees, drop) => {
  expect(35.5 + 137 - pistonPinHeight(1, toRadians(degrees))).toBeCloseTo(drop, 2);
});

describe('the crankshaft', () => {
  test.each(sharedJournals.points)('holds the rods of cylinders %s and %s on one journal', (right, left) => {
    for (const driveAngle of EVERY_10_DEGREES) {
      const apart = distance(pointOf(connectingRod(right, driveAngle)), pointOf(connectingRod(left, driveAngle)));

      expect(apart).toBeLessThan(1e-9);
    }
  });

  test('is flat, as on the drawing of the manual: the middle journals are opposite to the outer ones', () => {
    const [first, second, third, fourth] = [1, 2, 3, 4].map((cylinder) => pointOf(connectingRod(cylinder, 0)));
    const across = 2 * 35.5;

    expect(distance(first ?? [NaN, NaN], fourth ?? [NaN, NaN])).toBeCloseTo(0, 9);
    expect(distance(second ?? [NaN, NaN], third ?? [NaN, NaN])).toBeCloseTo(0, 9);
    expect(distance(first ?? [NaN, NaN], second ?? [NaN, NaN])).toBeCloseTo(across, 9);
  });
});

test.each(CYLINDERS)('the rod of cylinder %s reaches its piston, which stays in its bank', (cylinder) => {
  for (const driveAngle of EVERY_10_DEGREES) {
    const rod = connectingRod(cylinder, driveAngle);
    const [y, z] = pointOf(rod);
    const lean = rod.rotation?.angle ?? NaN;
    const pin = pointOf(piston(cylinder, driveAngle));

    expect(distance([y + 137 * Math.cos(lean), z + 137 * Math.sin(lean)], pin)).toBeLessThan(1e-9);
    expect(toDegrees(Math.atan2(pin[1], pin[0]))).toBeCloseTo(cylinder <= 4 ? -45 : 45, 9);
  }
});

/** By hand, for cylinder 1: exhaust from 180 - 54 to 360 + 10 degrees, inlet from 360 - 16 to 540 + 48. */
describe.each([
  ['exhaust', 126, 370],
  ['inlet', 344, 588],
] as const)('the %s valves', (kind, opens, closes) => {
  test('are open between the angles of the documents only', () => {
    const around = [opens - 1, opens + 2, closes - 2, closes + 1];
    const lifts = around.map((degrees) => valveLift(kind, 1, toRadians(degrees)));

    expect(lifts.map((lift) => lift > 0)).toEqual([false, true, true, false]);
  });

  test('open by 7.9 mm at the most, halfway', () => {
    const lifts = Array.from({ length: 720 }, (_, degrees) => valveLift(kind, 1, toRadians(degrees)));

    expect(valveLift(kind, 1, toRadians((opens + closes) / 2))).toBeCloseTo(7.9, 9);
    expect(Math.max(...lifts)).toBeCloseTo(7.9, 9);
  });

  test.each(CYLINDERS)('of cylinder %s are shut when it fires', (cylinder) => {
    const fires = [0, 540, 180, 360, 90, 630, 270, 450][cylinder - 1] ?? NaN;

    expect(valveLift(kind, cylinder, toRadians(fires))).toBe(0);
  });
});

describe('the camshafts', () => {
  test('turn half as fast as the crankshaft, against it: a gear stands in between', () => {
    expect(camshaftAngle(toRadians(720))).toBeCloseTo(toRadians(-360), 9);
  });

  test('are four times the same part: the lobes of both banks follow each other alike', () => {
    const [right, left] = [ROWS.right, ROWS.left].map((row) => (
      row.map((cylinder) => Math.round(toDegrees(lobeAngle(cylinder)) + 720) % 360)));

    expect(right).toEqual([0, 270, 90, 180]);
    expect(left).toEqual(right);
  });

  test.each(CYLINDERS)('point the lobes of cylinder %s at its valves when these are the most open', (cylinder) => {
    for (const [kind, peak] of [['exhaust', 248], ['inlet', 466]] as const) {
      const fires = [0, 540, 180, 360, 90, 630, 270, 450][cylinder - 1] ?? NaN;
      const lobe = camshaftTurn(kind, bankOf(cylinder), toRadians(fires + peak)) + lobeAngle(cylinder);
      const center = pointOf({ position: camshaft(kind, bankOf(cylinder)) });
      const tappet = pointOf({ position: valvePoint({ kind, cylinder, side: 1 }, 20) });

      expect(distance([center[0] + 20 * Math.cos(lobe), center[1] + 20 * Math.sin(lobe)], tappet)).toBeLessThan(1e-9);
    }
  });
});
