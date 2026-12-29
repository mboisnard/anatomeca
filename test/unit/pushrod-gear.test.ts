import { describe, expect, test } from 'vitest';
import { toDegrees } from '../../src/core/angle.ts';
import type { Vector2 } from '../../src/core/mechanisms/belt.ts';
import { pushrodPose, type PushrodLinkage } from '../../src/core/mechanisms/pushrod.ts';
import { flatTappet, pushrod, rocker } from '../../src/modelling/pushrod-gear.ts';
import { cylinderX, cylinderY, type Solid } from '../../src/modelling/solid.ts';

/** The rod lies flat and the valve nearly so, as in an engine with flat cylinders. */
const FLAT: PushrodLinkage = {
  foot: [44, -98],
  head: [325, -88],
  pivot: [329, -55],
  tip: [339.3, -19],
  push: [1, 0],
  give: [-1, 0],
  clearance: 0.1,
};
/** The rod stands and the valve hangs, as in an engine with cylinders in a row. */
const UPRIGHT: PushrodLinkage = {
  foot: [-30, 60],
  head: [-22, 260],
  pivot: [0, 262],
  tip: [32, 263],
  push: [0, 1],
  give: [0, -1],
  clearance: 0.2,
};
const SIZES = {
  aside: 19,
  shaftRadius: 9,
  hub: { radius: 13, width: 20 },
  rodBallRadius: 4.5,
  screwTipRadius: 4,
};
const ROD = { radius: 4, ballRadius: 4.5, boreRadius: 1.5 };
const TAPPET = { foot: { radius: 15, height: 3 }, radius: 10, height: 48, seat: 30, ballRadius: 4.5 };
const TRAVELS = [0, 2, 4, 6, 7.8];

/** Turns and moves, in the plane of a linkage, a solid drawn upright at the origin. */
function placed(solid: Solid, [x, y]: Vector2, [right, up]: Vector2, along = 0): Solid {
  return solid.rotate([toDegrees(Math.atan2(right, up)), 0, 0]).translate([along, y, x]);
}

function rocking(linkage: PushrodLinkage, travel: number) {
  const { foot, rodTurn, rockerTurn, lift } = pushrodPose(linkage, travel);
  const [dx, dy] = [linkage.head[0] - linkage.foot[0], linkage.head[1] - linkage.foot[1]];
  const upright = Math.atan2(dx, dy) - rodTurn;
  const rod = pushrod({ ...ROD, length: Math.hypot(dx, dy) });
  return {
    lift,
    rod: placed(rod, foot, [Math.sin(upright), Math.cos(upright)], -SIZES.aside / 2),
    arm: rocker(linkage, SIZES)
      .rotate([-toDegrees(rockerTurn), 0, 0])
      .translate([0, linkage.pivot[1], linkage.pivot[0]]),
  };
}

test('a pushrod is as long as asked between its round ends, with a bore through it', () => {
  const solid = pushrod({ ...ROD, length: 280 });
  const { min, max } = solid.boundingBox();

  expect([min[1], max[1]].map((end) => Math.round(end))).toEqual([-4, 284]);
  expect(solid.genus()).toBe(1);
  expect(solid.intersect(cylinderY(1.3, -10, 290)).volume()).toBe(0);
});

test('a flat tappet has a flat face as wide as asked, and holds the round end of the rod', () => {
  const solid = flatTappet(TAPPET);
  const rod = pushrod({ ...ROD, length: 100 }).translate([0, TAPPET.seat, 0]);

  expect(solid.decompose()).toHaveLength(1);
  expect(solid.slice(1).area()).toBeGreaterThan(0);
  expect(solid.boundingBox()).toMatchObject({ min: [expect.closeTo(-15, 1), 0, expect.closeTo(-15, 1)] });
  expect(solid.intersect(rod).volume()).toBe(0);
  expect(solid.translate([0, 0.3, 0]).intersect(rod).volume()).toBeGreaterThan(0);
});

describe.each([['flat', FLAT], ['upright', UPRIGHT]] as const)('a rocker in a linkage that stands %s', (_, linkage) => {
  const solid = rocker(linkage, SIZES);

  test('is one piece that turns on its shaft', () => {
    expect(solid.decompose()).toHaveLength(1);
    expect(solid.intersect(cylinderX(SIZES.shaftRadius, -50, 50)).volume()).toBe(0);
    expect(solid.intersect(cylinderX(SIZES.shaftRadius + 1, -50, 50)).volume()).toBeGreaterThan(0);
  });

  test.each(TRAVELS)('keeps the rod in its cup after %s mm', (travel) => {
    const { rod, arm } = rocking(linkage, travel);

    expect(arm.intersect(rod).volume()).toBeLessThan(0.5);
    expect(arm.minGap(rod, 5)).toBeLessThan(0.15);
  });

  test.each(TRAVELS)('presses the end of the stem after %s mm, and never goes through it', (travel) => {
    const { lift, arm } = rocking(linkage, travel);
    const { tip, give, clearance } = linkage;
    const reach = SIZES.screwTipRadius + clearance + lift;
    const end: Vector2 = [tip[0] + give[0] * reach, tip[1] + give[1] * reach];
    const stem = placed(cylinderY(4, 0, 60), end, give, SIZES.aside / 2);

    expect(arm.intersect(stem).volume()).toBeLessThan(0.5);
    expect(arm.minGap(stem, 5)).toBeLessThan(clearance + 0.1);
  });
});
