import { Vector3 } from 'three';
import { expect, test } from 'vitest';
import { toRadians } from '../../src/core/angle.ts';
import { facing, inBank } from '../../src/core/mechanisms/bank.ts';
import type { Vector } from '../../src/core/vector.ts';
import { toMatrix } from '../../src/viewer/placement.ts';

const [LEFT, RIGHT] = [toRadians(45), toRadians(-45)];

function near(point: readonly number[]): unknown[] {
  return point.map((value): unknown => expect.closeTo(value, 9));
}

/** By hand: 100 mm up a bank at 45 degrees is 70.7 mm up and 70.7 mm to its side. */
test('a point of a bank has its mirror image on the other bank', () => {
  const half = Math.SQRT1_2;

  expect(inBank(LEFT, [5, 100, 0])).toEqual(near([5, 100 * half, 100 * half]));
  expect(inBank(RIGHT, [5, 100, 0])).toEqual(near([5, 100 * half, -100 * half]));
  expect(inBank(LEFT, [5, 100, 20])).toEqual(near([5, 80 * half, 120 * half]));
  expect(inBank(RIGHT, [5, 100, 20])).toEqual(near([5, 80 * half, -120 * half]));
});

/** Where a point drawn upright with its front at +z ends up. */
function placed(side: 1 | -1, lean: number, point: Vector): number[] {
  return new Vector3(...point).applyMatrix4(toMatrix(facing(side, lean, [1, 2, 3]))).toArray();
}

test('a part of the left bank keeps its ends, and leans with its front towards the outside', () => {
  const half = Math.SQRT1_2;

  expect(placed(1, LEFT, [0, 10, 0])).toEqual(near([1, 2 + 10 * half, 3 + 10 * half]));
  expect(placed(1, LEFT, [7, 0, 10])).toEqual(near([8, 2 - 10 * half, 3 + 10 * half]));
});

test('the same part turned round for the right bank leans the other way, with its front still towards the outside', () => {
  const half = Math.SQRT1_2;

  expect(placed(-1, RIGHT, [0, 10, 0])).toEqual(near([1, 2 + 10 * half, 3 - 10 * half]));
  expect(placed(-1, RIGHT, [7, 0, 10])).toEqual(near([-6, 2 - 10 * half, 3 - 10 * half]));
});
