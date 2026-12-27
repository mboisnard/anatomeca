import { Vector3 } from 'three';
import { expect, test } from 'vitest';
import { between, type Framing } from '../../src/viewer/camera/glide.ts';

function framing(degrees: number, radius: number): Framing {
  const angle = (degrees * Math.PI) / 180;
  return { center: new Vector3(radius, 0, 0), direction: new Vector3(Math.sin(angle), 0, Math.cos(angle)), radius };
}

test('a glide starts and ends exactly where asked', () => {
  const [start, end] = [framing(20, 100), framing(80, 25)];

  for (const [progress, expected] of [[0, start], [1, end]] as const) {
    const { center, direction, radius } = between(start, end, progress);
    expect(center.distanceTo(expected.center)).toBeCloseTo(0, 9);
    expect(direction.distanceTo(expected.direction)).toBeCloseTo(0, 9);
    expect(radius).toBeCloseTo(expected.radius, 9);
  }
});

test('the camera goes around by the short way, and stays outside', () => {
  const { direction, radius } = between(framing(170, 100), framing(-170, 25), 0.5);

  expect(direction.z).toBeCloseTo(-1, 9);
  expect(direction.length()).toBeCloseTo(1, 9);
  expect(radius).toBeCloseTo(50, 9);
});
