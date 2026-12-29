import { expect, test } from 'vitest';
import {
  baseRadius,
  rockerAngle,
  rollerAt,
  rollerCamOutline,
  type RollerRocker,
} from '../../src/core/mechanisms/roller-rocker.ts';

/** Level when the valve is shut: 40 mm from the support to the pad, the roller half way, 30 mm under the cam. */
const LEVEL: RollerRocker = { support: [0, -40], roller: [0, -20], rollerRadius: 10, pad: [0, 0], cam: [30, -20] };

test('a shut valve leaves the rocker and its roller where they are drawn', () => {
  expect(rockerAngle(LEVEL, 0)).toBeCloseTo(0, 12);
  expect(rollerAt(LEVEL, 0)).toEqual([expect.closeTo(0, 12), expect.closeTo(-20, 12)]);
});

/** By hand: the pad goes down by 8 mm at the end of an arm of 40 mm, the roller by half as much. */
test('a roller half way along the arm goes down half as much as the valve', () => {
  const [along, across] = rollerAt(LEVEL, 8);

  expect(rockerAngle(LEVEL, 8)).toBeCloseTo(Math.asin(0.2), 12);
  expect(along).toBeCloseTo(-4, 12);
  expect(across).toBeCloseTo(-40 + 20 * Math.sqrt(0.96), 12);
});

test('a cam that never opens the valve is round, and touches the roller', () => {
  const outline = rollerCamOutline(LEVEL, () => 0, 90);

  expect(baseRadius(LEVEL)).toBe(20);
  expect(outline.map((point) => Math.hypot(...point))).toEqual(outline.map((): unknown => expect.closeTo(20, 6)));
});

/** A lift that varies all the way round, so that every point of the cam is tried. */
function lift(fromPeak: number): number {
  return 4 + 4 * Math.cos(fromPeak);
}

test.each([0, 0.4, 1.5, Math.PI, -0.4, -1.5])('turned by %s from its peak, the cam touches the roller and no more', (turned) => {
  const [along, across] = rollerAt(LEVEL, lift(turned));
  const roller = [along - LEVEL.cam[0], across - LEVEL.cam[1]] as const;
  const gaps = rollerCamOutline(LEVEL, lift, 1440).map(([a, b]) => (
    Math.hypot(
      a * Math.cos(turned) + b * Math.sin(turned) - roller[0],
      b * Math.cos(turned) - a * Math.sin(turned) - roller[1],
    ) - LEVEL.rollerRadius));

  expect(Math.min(...gaps)).toBeCloseTo(0, 3);
});
