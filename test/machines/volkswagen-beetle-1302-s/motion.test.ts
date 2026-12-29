import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import type { Placement } from '../../../src/core/machine.ts';
import { facts, firing } from '../../../src/machines/volkswagen-beetle-1302-s/facts.ts';
import {
  CYLINDER_END,
  cylinderPosition,
  lobePosition,
  VALVE_FACE,
  valvePosition,
} from '../../../src/machines/volkswagen-beetle-1302-s/layout.ts';
import {
  beltTravel,
  camshaftAngle,
  connectingRod,
  CYCLE,
  cylinderAngle,
  fanAngle,
  lobeAngle,
  piston,
  pistonPinDistance,
  tappetTravel,
  valveTrain,
} from '../../../src/machines/volkswagen-beetle-1302-s/motion.ts';

const CYLINDERS = [1, 2, 3, 4];
const KINDS = ['inlet', 'exhaust'] as const;
const EVERY_10_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 10 + 5));

/** Seen from the fan belt: up, then towards the right of the car. */
function pointOf({ position: [, y, z] = [NaN, NaN, NaN] }: Placement): readonly [number, number] {
  return [y, z];
}

/** 34.5 mm of crank and 137 mm of rod: 171.5 - √(137² - 34.5²) = 38.92 mm, by hand. */
test.each([[0, 0], [90, 38.92], [180, 69]])('at %s° the piston is %s mm below its highest point', (degrees, drop) => {
  expect(34.5 + 137 - pistonPinDistance(1, toRadians(degrees))).toBeCloseTo(drop, 2);
});

describe('two cylinders that face each other', () => {
  test.each([[1, 3], [2, 4]])('%s and %s move out and in together, one on each side', (right, left) => {
    for (const driveAngle of EVERY_10_DEGREES) {
      const [upRight, out] = pointOf(piston(right, driveAngle));
      const [upLeft, outLeft] = pointOf(piston(left, driveAngle));

      expect(out).toBeGreaterThan(100);
      expect(outLeft).toBeCloseTo(-out, 9);
      expect([upRight, upLeft]).toEqual([expect.closeTo(0, 9), expect.closeTo(0, 9)]);
    }
  });

  test('when two pistons are out, the two others are in', () => {
    const outwards = CYLINDERS.map((cylinder) => Math.abs(pointOf(piston(cylinder, 0))[1]));

    expect(outwards.map((distance) => distance.toFixed(6)))
      .toEqual(['171.500000', '102.500000', '171.500000', '102.500000']);
  });

  test('are pushed by opposite journals, never by the same one', () => {
    for (const [right, left] of [[1, 3], [2, 4]] as const) {
      const [rightPin, leftPin] = [pointOf(connectingRod(right, 1)), pointOf(connectingRod(left, 1))];

      expect(rightPin[0]).toBeCloseTo(-leftPin[0], 9);
      expect(rightPin[1]).toBeCloseTo(-leftPin[1], 9);
      expect(cylinderPosition(left) - cylinderPosition(right)).toBeCloseTo(facts.bankOffset.value, 9);
    }
  });
});

test.each(CYLINDERS)('the rod of cylinder %s reaches its piston', (cylinder) => {
  for (const driveAngle of EVERY_10_DEGREES) {
    const rod = connectingRod(cylinder, driveAngle);
    const [y, z] = pointOf(rod);
    const lean = rod.rotation?.angle ?? NaN;
    const pin = pointOf(piston(cylinder, driveAngle));

    expect(y + 137 * Math.cos(lean)).toBeCloseTo(pin[0], 9);
    expect(z + 137 * Math.sin(lean)).toBeCloseTo(pin[1], 9);
  }
});

test('a cylinder fires at each half turn, with its piston out, in the order of the documents', () => {
  const order = [0, 180, 360, 540].map((degrees) => (
    CYLINDERS.find((cylinder) => Math.abs(cylinderAngle(cylinder, toRadians(degrees))) < 1e-9)));

  expect(order).toEqual([1, 4, 3, 2]);
  expect(order).toEqual(firing.points.map(([cylinder]) => cylinder));
});

describe('the camshaft', () => {
  test('turns once while the crankshaft turns twice, the other way', () => {
    expect(camshaftAngle(CYCLE)).toBeCloseTo(-2 * Math.PI, 9);
  });

  test.each(KINDS)('has one %s lobe for two valves that face each other', (kind) => {
    for (const [right, left] of [[1, 3], [2, 4]] as const) {
      const apart = lobeAngle(kind, right) - lobeAngle(kind, left);

      expect(Math.cos(apart)).toBeCloseTo(1, 9);
    }
  });

  test.each(KINDS)('its %s lobe points at the tappet when the valve is wide open', (kind) => {
    const top = EVERY_10_DEGREES.reduce((best, angle) => (
      tappetTravel(kind, 4, angle) > tappetTravel(kind, 4, best) ? angle : best));
    const pointing = lobeAngle(kind, 4) + camshaftAngle(top);

    // Cylinder 4 is on the left: 90 degrees from the top, against the direction of the angles
    expect(Math.cos(pointing + Math.PI / 2)).toBeGreaterThan(Math.cos(toRadians(5)));
  });

  test.each(KINDS)('its %s lobe stands halfway between the two valves that it opens', (kind) => {
    for (const [right, left, end] of [[1, 3, 'front'], [2, 4, 'rear']] as const) {
      const middle = (valvePosition(kind, right) + valvePosition(kind, left)) / 2;

      expect(lobePosition(kind, end)).toBeCloseTo(middle, 9);
    }
  });
});

describe('the valves', () => {
  /** In degrees since the cylinder fired, by hand: 360 - 7.5 to 540 + 37, then 180 - 44.5 to 360 + 4. */
  test.each([
    ['inlet', 352.5, 577, facts.inletLift],
    ['exhaust', 135.5, 364, facts.exhaustLift],
  ] as const)('the %s one opens and closes as declared, as far as declared', (kind, opens, closes, lift) => {
    const lifts = Array.from({ length: 7200 }, (_, i) => valveTrain(kind, 1, toRadians(i / 10)).lift);
    // The form measures with a clearance of 1 mm: the valve then only moves once the rocker has gone that far
    const missing = facts.timingClearance.value - facts.valveClearance.value;
    const open = lifts.flatMap((height, i) => (height > missing ? [i / 10] : []));

    expect(Math.abs((open.at(0) ?? NaN) - opens)).toBeLessThan(0.5);
    expect(Math.abs((open.at(-1) ?? NaN) - closes)).toBeLessThan(0.5);
    expect(Math.abs(Math.max(...lifts) - lift.value)).toBeLessThan(0.1);
  });

  test('stay shut while the gas burns, and are never hit by the piston', () => {
    expect(KINDS.map((kind) => valveTrain(kind, 1, toRadians(60)).lift)).toEqual([0, 0]);
    for (const driveAngle of EVERY_10_DEGREES) {
      const crown = pistonPinDistance(1, driveAngle) + facts.pistonPinToCrown.value;
      const lowest = Math.max(...KINDS.map((kind) => valveTrain(kind, 1, driveAngle).lift));

      expect(crown).toBeLessThan(CYLINDER_END);
      expect(VALVE_FACE[0] - lowest - crown).toBeGreaterThan(2);
    }
  });

  test('the rod barely leans while its rocker swings', () => {
    const rests = valveTrain('inlet', 1, 0);
    const poses = EVERY_10_DEGREES.map((driveAngle) => valveTrain('inlet', 1, driveAngle));

    expect(rests.rockerTurn).toBeCloseTo(0, 9);
    expect(Math.max(...poses.map(({ rodTurn }) => Math.abs(toDegrees(rodTurn))))).toBeLessThan(0.2);
    expect(Math.max(...poses.map(({ rockerTurn }) => toDegrees(rockerTurn)))).toBeCloseTo(13.6, 0);
  });
});

test('the belt turns the fan 31 times while the crankshaft turns 20 times, and never slips', () => {
  const twentyTurns = toRadians(20 * 360);

  expect(fanAngle(twentyTurns)).toBeCloseTo(toRadians(31 * 360), 9);
  expect(beltTravel(twentyTurns)).toBeCloseTo(31 * Math.PI * facts.generatorPulleyDiameter.value, 6);
});
