import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../src/core/angle.ts';
import { evenLift } from '../../src/core/mechanisms/cam.ts';
import {
  followerLift,
  FOUR_STROKES,
  lobeLift,
  openingAngles,
  peakAngles,
  smoothLobes,
  sparkAt,
  startAngles,
  strokeAt,
} from '../../src/core/mechanisms/four-stroke.ts';

test('a chamber goes through its four strokes in two turns, and starts again', () => {
  const middles = [-90, 90, 270, 450, 630, 810].map((degrees) => strokeAt(toRadians(degrees)));

  expect(middles).toEqual(['compression', 'power', 'exhaust', 'intake', 'compression', 'power']);
  expect(toDegrees(FOUR_STROKES)).toBeCloseTo(720, 9);
});

test('each chamber starts at the angle of the table, and a chamber that does not exist has none', () => {
  const start = startAngles([[1, 0], [2, 450]]);

  expect(toDegrees(start(2))).toBeCloseTo(450, 9);
  expect(() => start(3)).toThrow(RangeError);
});

/** By hand. Exhaust: from 180 - 50 to 360 + 10 degrees. Inlet: from 360 - 20 to 540 + 40. */
test('a lobe peaks halfway between the opening and the closing of its port', () => {
  const peaks = peakAngles({ inletOpens: 20, inletCloses: 40, exhaustOpens: 50, exhaustCloses: 10 });

  expect(toDegrees(peaks.exhaust)).toBeCloseTo((130 + 370) / 2, 9);
  expect(toDegrees(peaks.inlet)).toBeCloseTo((340 + 580) / 2, 9);
});

describe('a lobe that is 10 mm high and lifts for 60 degrees on each side', () => {
  const lobe = { peak: toRadians(460), lift: evenLift([[0, 10], [30, 5], [60, 0]]), clearance: 0.5 };
  function follower(degrees: number): number {
    return followerLift(lobe, toRadians(degrees));
  }

  test('lifts for twice as long on the machine, since its shaft turns half as fast', () => {
    expect([339, 400, 460, 520, 581].map((degrees) => lobeLift(lobe, toRadians(degrees)))).toEqual([
      0,
      expect.closeTo(5, 9),
      10,
      expect.closeTo(5, 9),
      0,
    ]);
  });

  test('first takes up the clearance, then moves its follower', () => {
    expect(follower(460)).toBeCloseTo(9.5, 9);
    expect(follower(341)).toBe(0);
  });

  test('does the same thing one cycle later', () => {
    expect(follower(400 + 720)).toBeCloseTo(4.5, 9);
    expect(follower(400 - 720)).toBeCloseTo(4.5, 9);
  });
});

test('smooth lobes only lift between the opening and the closing of their port, by the declared lift at most', () => {
  const timing = { inletOpens: 20, inletCloses: 40, exhaustOpens: 50, exhaustCloses: 10 };
  const lobes = smoothLobes(timing, 8);
  const openings = openingAngles(timing);

  expect([toDegrees(openings.exhaust), toDegrees(openings.inlet)]).toEqual([
    expect.closeTo(130, 9),
    expect.closeTo(340, 9),
  ]);
  for (const [lobe, opens, closes] of [[lobes.exhaust, 130, 370], [lobes.inlet, 340, 580]] as const) {
    const lifts = [opens - 1, opens + 5, (opens + closes) / 2, closes - 5, closes + 1].map((degrees) => (
      followerLift(lobe, toRadians(degrees))));

    expect(lifts).toEqual([0, lifts[3], expect.closeTo(8, 9), expect.any(Number), 0]);
    expect(lifts[1]).toBeGreaterThan(0);
  }
});

test('a spark only shows around the moment when its chamber starts to push', () => {
  expect([-360, -14, 0, 14, 360, 720].map((degrees) => sparkAt(toRadians(degrees)))).toEqual([0, 0, 1, 0, 0, 1]);
  expect(sparkAt(toRadians(-7))).toBeCloseTo(0.5, 9);
});
