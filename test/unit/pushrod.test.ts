import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../src/core/angle.ts';
import { pushrodPose, type PushrodLinkage } from '../../src/core/mechanisms/pushrod.ts';

/** A rod of 100 mm that lies flat, under a rocker that stands: 30 mm below its pivot, 36 mm above. */
const LINKAGE: PushrodLinkage = {
  foot: [-100, -30],
  head: [0, -30],
  pivot: [0, 0],
  tip: [0, 36],
  push: [1, 0],
  give: [-1, 0],
  clearance: 0,
};

test('at rest, nothing has turned and the stem has not moved', () => {
  const pose = pushrodPose(LINKAGE, 0);

  expect(pose.foot).toEqual([-100, -30]);
  expect([pose.rodTurn, pose.rockerTurn, pose.lift].map(Math.abs)).toEqual([
    expect.closeTo(0, 9),
    expect.closeTo(0, 9),
    expect.closeTo(0, 9),
  ]);
});

describe('pushed by 6 mm', () => {
  const pose = pushrodPose(LINKAGE, 6);

  /**
   * By hand: the head of the rod is at (30 sin t, -30 cos t), still 100 mm from its foot at (-94, -30). This gives
   * 5640 sin t - 1800 cos t = -636 mm², so t = atan(1800 / 5640) - asin(636 / 5920.3) = 11.533 degrees.
   */
  test('the rocker turns until the rod fits again', () => {
    expect(toDegrees(pose.rockerTurn)).toBeCloseTo(11.533, 3);
    expect(pose.foot).toEqual([-94, -30]);
  });

  test('the stem moves 1.2 times as much, as its arm is 1.2 times as long', () => {
    expect(pose.lift).toBeCloseTo(36 * Math.sin(pose.rockerTurn), 9);
    expect(pose.lift / 6).toBeCloseTo(1.2, 2);
  });

  test('the rod still ends in the rocker, as long as before', () => {
    const lean = pose.rodTurn;
    const head = [-94 + 100 * Math.cos(lean), -30 + 100 * Math.sin(lean)];

    expect(head[0]).toBeCloseTo(30 * Math.sin(pose.rockerTurn), 9);
    expect(head[1]).toBeCloseTo(-30 * Math.cos(pose.rockerTurn), 9);
  });
});

test('the clearance is taken up first, then the stem follows', () => {
  const loose = { ...LINKAGE, clearance: 0.1 };

  expect(pushrodPose(loose, 0.05).lift).toBe(0);
  expect(pushrodPose(loose, 6).lift).toBeCloseTo(pushrodPose(LINKAGE, 6).lift - 0.1, 9);
});

/** Drawn the other way round, or leaning, the linkage is the same: a machine may hold it as it wants. */
test.each([30, 90, 200])('it moves in the same way once the whole plane has turned by %s degrees', (degrees) => {
  const [cosine, sine] = [Math.cos(toRadians(degrees)), Math.sin(toRadians(degrees))];
  function turn([x, y]: readonly [number, number]): readonly [number, number] {
    return [x * cosine - y * sine, x * sine + y * cosine];
  }
  const { foot, head, pivot, tip, push, give } = LINKAGE;
  const leaning = {
    foot: turn(foot),
    head: turn(head),
    pivot: turn(pivot),
    tip: turn(tip),
    push: turn(push),
    give: turn(give),
    clearance: 0,
  };

  expect(pushrodPose(leaning, 5).lift).toBeCloseTo(pushrodPose(LINKAGE, 5).lift, 9);
  expect(pushrodPose(leaning, 5).rockerTurn).toBeCloseTo(pushrodPose(LINKAGE, 5).rockerTurn, 9);
});

test('mirrored, the rocker turns the other way and the stem moves as much', () => {
  function mirror([x, y]: readonly [number, number]): readonly [number, number] {
    return [-x, y];
  }
  const { foot, head, pivot, tip, push, give } = LINKAGE;
  const mirrored = pushrodPose({
    foot: mirror(foot),
    head: mirror(head),
    pivot: mirror(pivot),
    tip: mirror(tip),
    push: mirror(push),
    give: mirror(give),
    clearance: 0,
  }, 5);

  expect(mirrored.rockerTurn).toBeCloseTo(-pushrodPose(LINKAGE, 5).rockerTurn, 9);
  expect(mirrored.lift).toBeCloseTo(pushrodPose(LINKAGE, 5).lift, 9);
});
