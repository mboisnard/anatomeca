import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../src/core/angle.ts';
import { leanToBank } from '../../src/core/mechanisms/bank.ts';
import { beltLinks, beltPath, firstTeeth, pitchRadius, tightenBelt } from '../../src/core/mechanisms/belt.ts';
import { arcLift, lobeOutline } from '../../src/core/mechanisms/cam.ts';
import { crossedHelices } from '../../src/core/mechanisms/crossed-gears.ts';
import { curveThrough } from '../../src/core/mechanisms/curve.ts';
import { chamberHeight, rodAngle, rodPlacement, sliderHeight } from '../../src/core/mechanisms/slider-crank.ts';

describe('slider and crank', () => {
  test('the rod keeps its length at any angle', () => {
    const crank = { crankRadius: 43.2, rodLength: 144 };

    for (let degrees = 0; degrees < 360; degrees += 7) {
      const angle = toRadians(degrees);
      const rise = sliderHeight(crank, angle) - crank.crankRadius * Math.cos(angle);
      expect(Math.hypot(crank.crankRadius * Math.sin(angle), rise)).toBeCloseTo(144, 9);
      expect(rise).toBeCloseTo(144 * Math.cos(rodAngle(crank, angle)), 9);
    }
  });

  /** A triangle of sides 3, 4 and 5. */
  test('the rod is placed on the pin of the crank, and its far end on the line of the slider', () => {
    const { position: [x, y, z] = [], rotation } = rodPlacement({ crankRadius: 3, rodLength: 5 }, Math.PI / 2, 7);
    const lean = rotation?.angle ?? NaN;

    expect([x, y, z]).toEqual([7, expect.closeTo(0, 9), 3]);
    expect([(y ?? NaN) + 5 * Math.cos(lean), (z ?? NaN) + 5 * Math.sin(lean)]).toEqual([
      expect.closeTo(4, 9),
      expect.closeTo(0, 9),
    ]);
  });

  test('a travel of 90 mm squeezed ten times leaves 10 mm at the top, and 100 mm at the bottom', () => {
    const crank = { crankRadius: 45, rodLength: 150 };

    expect(chamberHeight(crank, 10, 0)).toBeCloseTo(10, 9);
    expect(chamberHeight(crank, 10, Math.PI)).toBeCloseTo(100, 9);
  });
});

test('what leans to a bank keeps its place along the machine, and turns with the bank', () => {
  const { position: [x, y, z] = [], rotation } = leanToBank(Math.PI / 2, {
    position: [7, 3, 4],
    rotation: { axis: [1, 0, 0], angle: 0.1 },
  });

  expect([x, y, z]).toEqual([7, expect.closeTo(-4, 9), expect.closeTo(3, 9)]);
  expect(rotation).toEqual({ axis: [1, 0, 0], angle: Math.PI / 2 + 0.1 });
});

describe('curve through points', () => {
  const curve = curveThrough([[0, 10], [10, 4], [20, 0], [30, 0]]);

  test('passes through each point, and stays flat past the ends', () => {
    expect([-5, 0, 10, 20, 30, 99].map(curve)).toEqual([10, 10, 4, 0, 0, 0]);
  });

  test('never goes below a closed valve nor above the peak', () => {
    const values = Array.from({ length: 301 }, (_, i) => curve(i / 10));

    expect(Math.min(...values)).toBeGreaterThanOrEqual(0);
    expect(Math.max(...values)).toBeLessThanOrEqual(10);
  });
});

describe('cam lobe', () => {
  test('pushes a flat follower by the lift it was drawn from', () => {
    function lift(angle: number): number {
      return 5 * Math.max(0, Math.cos(angle)) ** 3;
    }
    const outline = lobeOutline(lift, 19, 2000);

    for (const angle of [0, 0.4, 0.9, 2, Math.PI]) {
      const reach = Math.max(...outline.map(([x, y]) => x * Math.cos(angle) + y * Math.sin(angle)));
      expect(reach).toBeCloseTo(19 + lift(angle), 2);
    }
  });

  /**
   * By hand: the nose is 15 + 8 - 5 = 18 mm away from the shaft, and the flank 45 - 15 = 30. They are 45 - 5 = 40
   * apart, so the flank ends at acos((40² - 18² - 30²) / (2 x 18 x 30)) = 69.63 degrees, and the nose at 44.68.
   */
  describe('made of arcs, 8 mm high', () => {
    const lift = arcLift({ baseRadius: 15, highest: 8, noseRadius: 5, flankRadius: 45 });

    test.each([[0, 8], [30, 5.588], [60, 0.422], [69.63, 0], [180, 0]])('%s° from its peak, it lifts %s mm', (at, height) => {
      expect(lift(toRadians(at))).toBeCloseTo(height, 3);
      expect(lift(toRadians(-at))).toBeCloseTo(height, 3);
    });

    test('its nose carries on into its flank without a step or a corner', () => {
      const [before, after] = [44.67, 44.69].map((at) => lift(toRadians(at)));
      const slopes = [44.6, 44.7].map((at) => (lift(toRadians(at + 0.01)) - lift(toRadians(at))) / toRadians(0.01));

      expect(before).toBeCloseTo(after ?? NaN, 2);
      expect(slopes[0]).toBeCloseTo(slopes[1] ?? NaN, 1);
    });
  });
});

describe('belt', () => {
  test('two equal pulleys: two straight runs and one full turn', () => {
    const belt = beltPath([{ center: [0, 0], radius: 10 }, { center: [0, 100], radius: 10 }]);

    expect(belt.length).toBeCloseTo(200 + 20 * Math.PI, 9);
  });

  test('is continuous, travels clockwise and closes on itself', () => {
    const belt = beltPath([
      { center: [0, 0], radius: 33 },
      { center: [-14, 170], radius: 27, outside: true },
      { center: [-5, 355], radius: 67 },
      { center: [98, 75], radius: 67 },
    ]);
    const step = belt.length / 2000;

    for (let i = 0; i < 2000; i += 1) {
      const [from, to] = [belt.at(i * step).position, belt.at((i + 1) * step).position];
      const jump = Math.hypot(to[0] - from[0], to[1] - from[1]);
      expect(jump).toBeGreaterThan(step * 0.99);
      expect(jump).toBeLessThan(step * 1.0001);
    }
  });

  describe('with teeth', () => {
    const pulleys = [{ center: [0, 0], radius: 10 }, { center: [0, 100], radius: 10 }] as const;
    const path = beltPath(pulleys);
    const pitch = path.length / 24;

    test('runs on a wheel at the radius where its teeth fit around', () => {
      expect(pitchRadius(20, Math.PI)).toBeCloseTo(10, 9);
    });

    test('has a tooth where it reaches each pulley, when half of it is a whole number of teeth', () => {
      expect(firstTeeth(path, pulleys, pitch).map(toDegrees)).toEqual([
        expect.closeTo(90, 6),
        expect.closeTo(-90, 6),
      ]);
    });

    test('puts each piece where the next one was, once it has moved by one tooth', () => {
      const belt = { path, plane: 5, links: 24 };
      const [before, after] = [beltLinks(belt, 0), beltLinks(belt, pitch)];

      expect(before).toHaveLength(24);
      expect(before[0]?.position?.map((value) => value + 0)).toEqual([5, expect.closeTo(0, 9), expect.closeTo(10, 9)]);
      const gaps = after.slice(0, -1).map(({ position: [, y = NaN, z = NaN] = [] }, i) => {
        const [, nextY = NaN, nextZ = NaN] = before[i + 1]?.position ?? [];
        return Math.hypot(nextY - y, nextZ - z);
      });
      expect(Math.max(...gaps)).toBeLessThan(1e-6);
    });
  });

  test('is tightened by moving a pulley, until it has its own length', () => {
    const { offset, belt } = tightenBelt({
      pulleysAt: (distance) => [{ center: [0, 0], radius: 10 }, { center: [0, distance], radius: 10 }],
      length: 200 + 20 * Math.PI,
      slack: 0,
      tight: 1000,
    });

    expect(offset).toBeCloseTo(100, 6);
    expect(belt.length).toBeCloseTo(200 + 20 * Math.PI, 6);
  });
});

describe('wheels whose axes cross', () => {
  test('two equal wheels at a right angle share the lean of their teeth', () => {
    expect(crossedHelices({ angle: Math.PI / 2, radii: [10, 10], teeth: [13, 13] }).map(toDegrees)).toEqual([
      expect.closeTo(45, 9),
      expect.closeTo(45, 9),
    ]);
  });

  /** By hand from the radius of a helical gear, module × teeth ÷ (2 × cos lean), for a normal module of 2 mm. */
  test('teeth cut by the same tool at 60° and 30° give back these angles', () => {
    const radii = [10 / Math.cos(toRadians(60)), 20 / Math.cos(toRadians(30))] as const;

    expect(crossedHelices({ angle: toRadians(90), radii, teeth: [10, 20] }).map(toDegrees)).toEqual([
      expect.closeTo(60, 9),
      expect.closeTo(30, 9),
    ]);
  });
});
