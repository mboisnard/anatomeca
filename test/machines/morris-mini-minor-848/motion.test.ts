import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import { pushrodPose } from '../../../src/core/mechanisms/pushrod.ts';
import { facts, firing } from '../../../src/machines/morris-mini-minor-848/facts.ts';
import {
  cylinderPosition,
  IDLER_SHAFT,
  INPUT_SHAFT,
  linkageOf,
  VALVE_FACE,
  valvePosition,
} from '../../../src/machines/morris-mini-minor-848/layout.ts';
import {
  camshaftAngle,
  connectingRod,
  CYCLE,
  cylinderAngle,
  idlerAngle,
  inputShaftAngle,
  lobeAngle,
  pistonPinHeight,
  tappetTravel,
  valveTrain,
} from '../../../src/machines/morris-mini-minor-848/motion.ts';

const CYLINDERS = [1, 2, 3, 4];
const KINDS = ['inlet', 'exhaust'] as const;
const EVERY_10_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 10 + 5));
const EVERY_DEGREE = Array.from({ length: 720 }, (_, degrees) => degrees);

/** The lift of a valve of cylinder 1, with a given clearance. */
function liftWith(clearance: number, kind: (typeof KINDS)[number], degrees: number): number {
  return pushrodPose(linkageOf(clearance), tappetTravel(kind, 1, toRadians(degrees))).lift;
}

/** 34.13 mm of crank and 146.05 mm of rod: 180.18 - √(146.05² - 34.13²) = 38.17 mm, by hand. */
test.each([[0, 0], [90, 38.17], [180, 68.26]])('at %s° the piston is %s mm below its highest point', (degrees, drop) => {
  expect(180.18 - pistonPinHeight(1, toRadians(degrees))).toBeCloseTo(drop, 2);
});

test('pistons 1 and 4 move together, against 2 and 3', () => {
  expect(CYLINDERS.map((cylinder) => Math.round(pistonPinHeight(cylinder, 0)))).toEqual([180, 112, 112, 180]);
});

test.each(CYLINDERS)('the rod of cylinder %s reaches its piston', (cylinder) => {
  for (const driveAngle of EVERY_10_DEGREES) {
    const { position: [x, y, z] = [NaN, NaN, NaN], rotation } = connectingRod(cylinder, driveAngle);
    const lean = rotation?.angle ?? NaN;

    expect(x).toBe(cylinderPosition(cylinder));
    expect(y + 146.05 * Math.cos(lean)).toBeCloseTo(pistonPinHeight(cylinder, driveAngle), 9);
    expect(z + 146.05 * Math.sin(lean)).toBeCloseTo(0, 9);
  }
});

test('the crankshaft turns from the top towards the camshaft, clockwise for who looks at the chain', () => {
  const [, y, z] = connectingRod(1, toRadians(90)).position ?? [NaN, NaN, NaN];

  expect([y, z]).toEqual([expect.closeTo(0, 9), expect.closeTo(34.13, 9)]);
});

test('a cylinder fires at each half turn, with its piston at the top, in the order 1-3-4-2', () => {
  const order = [0, 180, 360, 540].map((degrees) => (
    CYLINDERS.find((cylinder) => Math.abs(cylinderAngle(cylinder, toRadians(degrees))) < 1e-9)));

  expect(order).toEqual([1, 3, 4, 2]);
  expect(order).toEqual(firing.points.map(([cylinder]) => cylinder));
});

test('counted from the flywheel, the cylinders would fire in the same order', () => {
  const [first = NaN, ...others] = [1, 3, 4, 2].map((cylinder) => 5 - cylinder);

  // 4-2-1-3 is the same round, started from cylinder 1
  expect([...others.slice(1), first, ...others.slice(0, 1)]).toEqual([1, 3, 4, 2]);
});

test('the camshaft turns once while the crankshaft turns twice, the same way', () => {
  expect(camshaftAngle(CYCLE)).toBeCloseTo(2 * Math.PI, 9);
});

describe('the gears that lead down to the gearbox', () => {
  test('turn the input shaft as fast as the crankshaft, and the same way', () => {
    expect(inputShaftAngle(1)).toBe(1);
  });

  test('need an idler, which turns the other way without slipping on its neighbours', () => {
    const { primaryGearTeeth, idlerGearTeeth } = facts;

    expect(-idlerAngle(1) * idlerGearTeeth.value).toBeCloseTo(primaryGearTeeth.value, 9);
  });

  test('drive the car forwards: the final drive turns the wheels against the crankshaft', () => {
    // The tops of the wheels move to the front, which is -z, while the top of the crankshaft moves to the rear.
    // Form 1047, p. 5: two pairs of gears lie between the input shaft and the final drive, then one, 64 teeth for 17
    const pairs = 2 + 1;
    const wheels = inputShaftAngle(1) * (-1) ** pairs;

    expect(Math.sin(wheels)).toBeLessThan(0);
  });

  test('stand one under the other, clear of the crankshaft', () => {
    expect(IDLER_SHAFT).toEqual([-82, 0]);
    // By hand: 82 mm further, 37° from straight down: 65.5 mm lower and 49.3 mm to the front
    expect(INPUT_SHAFT).toEqual([expect.closeTo(-147.5, 1), expect.closeTo(-49.3, 1)]);
  });
});

describe('the valves', () => {
  /** In degrees since the cylinder fired, by hand: 360 - 5 to 540 + 45, then 180 - 40 to 360 + 10. */
  const DECLARED = [['inlet', 355, 585], ['exhaust', 140, 370]] as const;

  /** Both forms declare the same angles, the one of 1959 with 0.48 mm of clearance and that of 1966 with 0.3 mm. */
  describe.each([0.48, 0.3])('with %s mm of clearance', (clearance) => {
    test.each(DECLARED)('the %s one opens and closes as declared', (kind, opens, closes) => {
      const open = EVERY_DEGREE.filter((degrees) => liftWith(clearance, kind, degrees) > 0);

      expect(Math.abs((open.at(0) ?? NaN) - opens)).toBeLessThan(4);
      expect(Math.abs((open.at(-1) ?? NaN) - closes)).toBeLessThan(4);
    });

    test.each(DECLARED)('the %s one is wide open 115° later', (kind, opens) => {
      const lifts = EVERY_DEGREE.map((degrees) => liftWith(clearance, kind, degrees));

      expect(lifts.indexOf(Math.max(...lifts))).toBe(opens + 115);
    });

    /** Form 1047, p. 3: three quarters of the highest lift 67.5° after the opening. */
    test.each(DECLARED)('the %s one reaches three quarters of its lift after 67.5°', (kind, opens) => {
      const highest = liftWith(clearance, kind, opens + 115);

      expect(liftWith(clearance, kind, opens + 67.5) / highest).toBeCloseTo(0.75, 1);
    });
  });

  test('open as far as both forms declare', () => {
    const highest = Math.max(...EVERY_DEGREE.map((degrees) => liftWith(0.3, 'inlet', degrees)));

    expect(highest).toBeCloseTo(7.24, 1);
    expect(Math.abs(highest - 7.14)).toBeLessThan(0.15);
  });

  test('stay shut while the gas burns', () => {
    for (const cylinder of CYLINDERS) {
      const fires = firing.points.find(([fired]) => fired === cylinder)?.[1] ?? NaN;
      const lifts = KINDS.map((kind) => valveTrain(kind, cylinder, toRadians(fires + 60)).lift);

      expect(lifts).toEqual([0, 0]);
    }
  });

  test('never come down to the block, so that no piston can hit them', () => {
    const lowest = Math.min(...EVERY_10_DEGREES.map((angle) => VALVE_FACE[0] - valveTrain('inlet', 1, angle).lift));

    expect(lowest).toBeGreaterThan(facts.blockHeight.value);
    expect(180.18 + facts.pistonPinToCrown.value).toBeLessThan(facts.blockHeight.value);
  });

  test('move without a jump, for the rod and for the rocker', () => {
    const poses = EVERY_10_DEGREES.map((driveAngle) => valveTrain('inlet', 1, driveAngle));

    expect(Math.max(...poses.map(({ rodTurn }) => Math.abs(toDegrees(rodTurn))))).toBeLessThan(1);
    // By hand: 6.04 mm at the end of an arm of 25.1 mm
    expect(Math.max(...poses.map(({ rockerTurn }) => Math.abs(toDegrees(rockerTurn))))).toBeCloseTo(13.9, 0);
  });
});

describe('the place of the parts', () => {
  test.each([[1, -111.48], [2, -40.4], [3, 40.4], [4, 111.48]])('cylinder %s stands at %s mm', (cylinder, x) => {
    expect(cylinderPosition(cylinder)).toBeCloseTo(x, 9);
  });

  test('the valves stand in the order of the photos, from the chain to the flywheel', () => {
    const row = CYLINDERS.flatMap((cylinder) => KINDS.map((kind) => (
      { name: `${kind} ${cylinder}`, x: valvePosition(kind, cylinder) })));

    expect(row.sort((a, b) => a.x - b.x).map(({ name }) => name)).toEqual([
      'exhaust 1',
      'inlet 1',
      'inlet 2',
      'exhaust 2',
      'exhaust 3',
      'inlet 3',
      'inlet 4',
      'exhaust 4',
    ]);
  });

  test.each(KINDS)('the %s lobe points up at its tappet when the valve is wide open', (kind) => {
    for (const cylinder of CYLINDERS) {
      const widest = EVERY_DEGREE.map(toRadians).reduce((best, angle) => (
        tappetTravel(kind, cylinder, angle) > tappetTravel(kind, cylinder, best) ? angle : best));

      expect(Math.cos(lobeAngle(kind, cylinder) + camshaftAngle(widest))).toBeCloseTo(1, 3);
    }
  });
});
