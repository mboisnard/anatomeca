import { expect, test } from 'vitest';
import { creasedNormals } from '../../tools/normals.ts';

const CREASE = Math.PI / 6;

test('a narrow slanted face does not tilt the large flat face next to it', () => {
  // A square of 100 mm facing up, then a strip of 1 mm that bends down by 20 degrees
  const down = Math.tan((20 * Math.PI) / 180);
  const positions = Float32Array.from([0, 0, 0, 100, 0, 0, 100, 0, -100, 0, 0, -100, 0, -down, 1, 100, -down, 1]);
  const triangles = Uint32Array.from([0, 1, 2, 0, 2, 3, 4, 5, 1, 4, 1, 0]);

  const [x, y, z] = creasedNormals(positions, triangles, CREASE);

  expect(Math.hypot(x ?? NaN, z ?? NaN)).toBeLessThan(0.02);
  expect(y).toBeGreaterThan(0.999);
});

test('two faces at a right angle keep a sharp edge', () => {
  const positions = Float32Array.from([0, 0, 0, 1, 0, 0, 0, 0, -1, 0, -1, 0]);
  const triangles = Uint32Array.from([0, 1, 2, 0, 3, 1]);

  const normals = creasedNormals(positions, triangles, CREASE);

  expect([...normals.subarray(0, 3)].map(Math.abs)).toEqual([0, 1, 0]);
  expect([...normals.subarray(9, 12)].map(Math.abs)).toEqual([0, 0, 1]);
});
