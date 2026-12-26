import { Quaternion, Vector3 } from 'three';
import { expect, test } from 'vitest';
import { cross, normalize, rotationTo, type Vector } from '../../src/core/vector.ts';

/** How far a vector ends from where the rotation should bring it. */
function miss(vector: Vector, { axis, angle }: ReturnType<typeof rotationTo>, expected: Vector): number {
  const turn = new Quaternion().setFromAxisAngle(new Vector3(...axis), angle);
  return new Vector3(...vector).applyQuaternion(turn).distanceTo(new Vector3(...expected));
}

const DIRECTIONS: Vector[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, 0, -1], [1, 2, 3], [-3, 1, -2], [1, 1e-9, 0]];

test.each(DIRECTIONS)('x is brought onto (%s, %s, %s), and y with it', (...direction) => {
  const x = normalize(direction);
  for (const helper of [[0, 0, 1], [0.3, 0.8, -0.5]] as const) {
    const y = normalize(cross(helper, x).some((part) => Math.abs(part) > 1e-3) ? cross(helper, x) : [0, 1, 0]);

    expect(miss([1, 0, 0], rotationTo(x, y), x)).toBeLessThan(1e-9);
    expect(miss([0, 1, 0], rotationTo(x, y), y)).toBeLessThan(1e-9);
  }
});
