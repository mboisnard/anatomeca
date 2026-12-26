import { expect, test } from 'vitest';
import { finish, trianglesByFinish } from '../../src/modelling/finish.ts';
import { boxBetween, union } from '../../src/modelling/solid.ts';

const casting = boxBetween([0, 0, 0], [100, 100, 100]);

test('a bolt keeps its material once joined to a casting', () => {
  const bolt = finish('steel', boxBetween([40, 90, 40], [60, 110, 60]));
  const faces = trianglesByFinish(union(casting, bolt).translate([5, 0, 0]));

  expect([...faces.keys()]).toEqual(expect.arrayContaining([null, 'steel']));
});

test('a cutter leaves its material on the face it cuts, and nowhere else', () => {
  const cutter = finish('machined-aluminium', boxBetween([-1, 90, -1], [101, 200, 101]));
  const solid = casting.subtract(cutter);
  const { vertProperties, triVerts } = solid.getMesh();
  const heights = (trianglesByFinish(solid).get('machined-aluminium') ?? [])
    .map((corner) => vertProperties[(triVerts[corner] ?? 0) * 3 + 1]);

  expect(new Set(heights)).toEqual(new Set([90]));
});
