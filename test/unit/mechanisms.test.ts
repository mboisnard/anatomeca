import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../src/core/angle.ts';
import { beltPath, tightenBelt } from '../../src/core/mechanisms/belt.ts';
import { lobeOutline } from '../../src/core/mechanisms/cam.ts';
import { crossedHelices } from '../../src/core/mechanisms/crossed-gears.ts';
import { curveThrough } from '../../src/core/mechanisms/curve.ts';
import { rodAngle, sliderHeight } from '../../src/core/mechanisms/slider-crank.ts';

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
