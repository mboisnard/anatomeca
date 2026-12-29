import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import { pushrodPose } from '../../../src/core/mechanisms/pushrod.ts';
import { facts, firing } from '../../../src/machines/renault-4-gtl-1128/facts.ts';
import {
  cylinderPosition,
  linkageOf,
  tappetPosition,
  VALVE_FACE,
  valvePosition,
} from '../../../src/machines/renault-4-gtl-1128/layout.ts';
import {
  camshaftAngle,
  connectingRod,
  CYCLE,
  cylinderAngle,
  distributorAngle,
  lobeAngle,
  pistonPinHeight,
  tappetTravel,
  valveTrain,
} from '../../../src/machines/renault-4-gtl-1128/motion.ts';

const CYLINDERS = [1, 2, 3, 4];
const KINDS = ['inlet', 'exhaust'] as const;
const EVERY_10_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 10 + 5));
/** From the crankshaft to the joint face of the head: 204 mm of block and 1.2 mm of gasket. */
const HEAD_FACE = 205.2;

/** The lift of a valve of cylinder 1, with the clearance that the form measures with. */
function measuredLift(kind: (typeof KINDS)[number], degrees: number): number {
  const linkage = linkageOf(kind, facts.timingClearance.value);
  return pushrodPose(linkage, tappetTravel(kind, 1, toRadians(degrees))).lift;
}

/** 36 mm of crank and 128 mm of rod: 164 - √(128² - 36²) = 41.17 mm, by hand. */
test.each([[0, 0], [90, 41.17], [180, 72]])('at %s° the piston is %s mm below its highest point', (degrees, drop) => {
  expect(36 + 128 - pistonPinHeight(1, toRadians(degrees))).toBeCloseTo(drop, 2);
});

test('pistons 1 and 4 move together, against 2 and 3', () => {
  expect(CYLINDERS.map((cylinder) => Math.round(pistonPinHeight(cylinder, 0)))).toEqual([164, 92, 92, 164]);
});

test.each(CYLINDERS)('the rod of cylinder %s reaches its piston', (cylinder) => {
  for (const driveAngle of EVERY_10_DEGREES) {
    const { position: [x, y, z] = [NaN, NaN, NaN], rotation } = connectingRod(cylinder, driveAngle);
    const lean = rotation?.angle ?? NaN;

    expect(x).toBe(cylinderPosition(cylinder));
    expect(y + 128 * Math.cos(lean)).toBeCloseTo(pistonPinHeight(cylinder, driveAngle), 9);
    expect(z + 128 * Math.sin(lean)).toBeCloseTo(0, 9);
  }
});

test('the crankshaft turns from the top towards the camshaft, clockwise for who looks at the chain', () => {
  const [, y, z] = connectingRod(1, toRadians(90)).position ?? [NaN, NaN, NaN];

  expect([y, z]).toEqual([expect.closeTo(0, 9), expect.closeTo(36, 9)]);
});

test('a cylinder fires at each half turn, with its piston at the top, in the order 1-3-4-2', () => {
  const order = [0, 180, 360, 540].map((degrees) => (
    CYLINDERS.find((cylinder) => Math.abs(cylinderAngle(cylinder, toRadians(degrees))) < 1e-9)));

  expect(order).toEqual([1, 3, 4, 2]);
  expect(order).toEqual(firing.points.map(([cylinder]) => cylinder));
});

test('the camshaft turns once while the crankshaft turns twice, the same way, and the distributor with it', () => {
  expect(camshaftAngle(CYCLE)).toBeCloseTo(2 * Math.PI, 9);
  // Clockwise from above: against the angles around +y
  expect(distributorAngle(CYCLE)).toBeCloseTo(-2 * Math.PI, 9);
});

describe('the valves, with the clearance of the form', () => {
  /**
   * Form 5313, group N, p. 4: degrees of the crankshaft since the declared opening, and lift in millimetres, the same
   * for both kinds. Past the declared closing, at 240°, this table still gives up to 0.29 mm: it contradicts the form.
   */
  const DECLARED = [
    [0, 0],
    [20, 0.85],
    [60, 4.48],
    [80, 5.93],
    [100, 6.8],
    [120, 7.1],
    [140, 6.78],
    [160, 5.86],
    [180, 4.41],
    [220, 0.78],
  ] as const;
  /** The motion follows the table of the lobe, which has no point near these two. */
  const FAR_FROM_THE_LOBE = [[40, 2.58], [200, 2.77]] as const;

  describe.each([['inlet', 360 - 12], ['exhaust', 180 - 52]] as const)('the %s one', (kind, opens) => {
    test.each(DECLARED)('%s° after it opens, follows the second table of the form: %s mm', (after, lift) => {
      expect(Math.abs(measuredLift(kind, opens + after) - lift)).toBeLessThan(0.1);
    });

    test.each(FAR_FROM_THE_LOBE)('%s° after it opens, stays near the second table: %s mm', (after, lift) => {
      expect(Math.abs(measuredLift(kind, opens + after) - lift)).toBeLessThan(0.6);
    });
  });

  test.each(KINDS)('the %s one opens as far as declared', (kind) => {
    const lifts = Array.from({ length: 720 }, (_, degrees) => measuredLift(kind, degrees));

    expect(Math.abs(Math.max(...lifts) - facts.valveLift.value)).toBeLessThan(0.1);
  });

  /** In degrees since the cylinder fired, by hand: 360 - 12 to 540 + 48, then 180 - 52 to 360 + 8. */
  test.each([['inlet', 348, 588], ['exhaust', 128, 368]] as const)(
    'the %s one opens and closes as declared',
    (kind, opens, closes) => {
      const open = Array.from({ length: 7200 }, (_, i) => i / 10).filter((degrees) => measuredLift(kind, degrees) > 0);

      expect(Math.abs((open.at(0) ?? NaN) - opens)).toBeLessThan(3);
      expect(Math.abs((open.at(-1) ?? NaN) - closes)).toBeLessThan(3);
    },
  );
});

describe('the valves of a running engine', () => {
  test('stay shut while the gas burns', () => {
    for (const cylinder of CYLINDERS) {
      const burning = toRadians((firing.points.find(([fired]) => fired === cylinder)?.[1] ?? NaN) + 60);

      expect(KINDS.map((kind) => valveTrain(kind, cylinder, burning).lift)).toEqual([0, 0]);
    }
  });

  /**
   * The sheet of the Renault 9 and 11 club, p. 3: when the exhaust valve of a cylinder is wide open, the inlet valve
   * and the exhaust valve of two others are shut, and can be set.
   */
  test.each([[1, 3, 4], [3, 4, 2], [4, 2, 1], [2, 1, 3]])(
    'when the exhaust valve %s is wide open, the inlet valve %s and the exhaust valve %s rest on their lobes',
    (open, inlet, exhaust) => {
      const angles = Array.from({ length: 720 }, (_, degrees) => toRadians(degrees));
      const widest = angles.reduce((best, angle) => (
        tappetTravel('exhaust', open, angle) > tappetTravel('exhaust', open, best) ? angle : best));

      expect(tappetTravel('inlet', inlet, widest)).toBe(0);
      expect(tappetTravel('exhaust', exhaust, widest)).toBe(0);
    },
  );

  test('are never hit by the piston', () => {
    for (const driveAngle of EVERY_10_DEGREES) {
      const crown = pistonPinHeight(1, driveAngle) + facts.pistonPinToCrown.value;
      for (const kind of KINDS) {
        const { lift } = valveTrain(kind, 1, driveAngle);
        const radius = (kind === 'inlet' ? facts.inletDiameter.value : facts.exhaustDiameter.value) / 2;
        const lowest = VALVE_FACE[0] - lift * Math.cos(toRadians(15)) - radius * Math.sin(toRadians(15));

        expect(lowest - crown).toBeGreaterThan(1);
      }
    }
  });

  test('open and close without a jump, for the rod and for the rocker', () => {
    const poses = EVERY_10_DEGREES.map((driveAngle) => valveTrain('inlet', 1, driveAngle));

    expect(Math.max(...poses.map(({ rodTurn }) => Math.abs(toDegrees(rodTurn))))).toBeLessThan(1);
    expect(Math.max(...poses.map(({ rockerTurn }) => Math.abs(toDegrees(rockerTurn))))).toBeCloseTo(16, 0);
  });
});

describe('the place of the parts', () => {
  test('the valves stand in the order of the photos, from the flywheel to the chain', () => {
    const row = CYLINDERS.flatMap((cylinder) => KINDS.map((kind) => (
      { name: `${kind} ${cylinder}`, x: valvePosition(kind, cylinder) })));

    expect(row.sort((a, b) => b.x - a.x).map(({ name }) => name)).toEqual([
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

  test('no rocker has to reach far aside: a tappet stands near its valve', () => {
    const aside = CYLINDERS.flatMap((cylinder) => KINDS.map((kind) => (
      Math.abs(tappetPosition(kind, cylinder) - valvePosition(kind, cylinder)))));

    expect(Math.max(...aside)).toBeLessThan(10);
  });

  test('the closed valves lie in the hollow of the head, over the middle of the cylinder', () => {
    const [height, aside] = VALVE_FACE;

    expect(height).toBeGreaterThan(HEAD_FACE);
    expect(height).toBeLessThan(HEAD_FACE + 12);
    expect(Math.abs(aside)).toBeLessThan(3);
  });

  test.each(KINDS)('the %s lobe points at its tappet when the valve is wide open', (kind) => {
    for (const cylinder of CYLINDERS) {
      const widest = Array.from({ length: 720 }, (_, degrees) => toRadians(degrees)).reduce((best, angle) => (
        tappetTravel(kind, cylinder, angle) > tappetTravel(kind, cylinder, best) ? angle : best));
      const pointing = lobeAngle(kind, cylinder) + camshaftAngle(widest);

      expect(Math.cos(pointing + toRadians(facts.tappetLean.value))).toBeCloseTo(1, 3);
    }
  });
});
