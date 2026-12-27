import { describe, expect, test } from 'vitest';
import { toRadians } from '../../src/core/angle.ts';
import { ballCenter } from '../../src/core/mechanisms/ball-joint.ts';
import { add, cross, dot, scale, type Vector } from '../../src/core/vector.ts';

const TRACKS = { radius: 32, offset: 4.5 };
const INPUT: Vector = [1, 0, 0];
const EVERY_15_DEGREES = Array.from({ length: 24 }, (_, i) => toRadians(i * 15));

/** A direction square to a shaft of the xy plane, after the shaft turned by this angle. */
function grooveOf(shaft: Vector, angle: number): Vector {
  return add(scale(cross([0, 0, 1], shaft), Math.cos(angle)), [0, 0, Math.sin(angle)]);
}

function distance(a: Vector, b: Vector): number {
  return Math.hypot(...add(a, scale(b, -1)));
}

describe.each([0, 10, 30, 45])('bent by %s°', (degrees) => {
  const bend = toRadians(degrees);
  const output: Vector = [Math.cos(bend), -Math.sin(bend), 0];

  test.each(EVERY_15_DEGREES)('one ball stays in the grooves of both halves, turned by the same angle: %s', (angle) => {
    const ball = ballCenter({ input: INPUT, output }, grooveOf(output, angle), TRACKS);

    // Each groove is an arc around its own centre: one before the joint, the other past it
    expect(distance(ball, scale(output, -TRACKS.offset))).toBeCloseTo(TRACKS.radius, 9);
    expect(distance(ball, scale(INPUT, TRACKS.offset))).toBeCloseTo(TRACKS.radius, 9);
    // The groove of the inner half has turned as much as that of the outer half: the speed is the same
    expect(dot(ball, cross(INPUT, grooveOf(INPUT, angle)))).toBeCloseTo(0, 9);
    expect(dot(ball, grooveOf(INPUT, angle))).toBeGreaterThan(0);
  });

  test('every ball is as far along one shaft as along the other', () => {
    for (const angle of EVERY_15_DEGREES) {
      const ball = ballCenter({ input: INPUT, output }, grooveOf(output, angle), TRACKS);

      expect(dot(ball, INPUT)).toBeCloseTo(-dot(ball, output), 9);
    }
  });
});
