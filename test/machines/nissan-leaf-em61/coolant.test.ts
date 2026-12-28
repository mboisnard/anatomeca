import { expect, test } from 'vitest';
import { coolantWay } from '../../../src/machines/nissan-leaf-em61/coolant.ts';
import type { PartId } from '../../../src/machines/nissan-leaf-em61/parts.ts';
import { pose } from '../../../src/machines/nissan-leaf-em61/pose.ts';
import { shapes } from '../../../src/machines/nissan-leaf-em61/shapes/index.ts';
import { waterWays } from '../../../src/machines/nissan-leaf-em61/shapes/motor-casing.ts';
import { story } from '../../../src/machines/nissan-leaf-em61/story.ts';
import { Passages } from '../passages.ts';

const passages = new Passages<PartId>({ shapes, pose });
const flows = story.find(({ id }) => id === 'cooling')?.flows ?? [];

test('the coolant meets no metal from one pipe to the other', () => {
  expect(flows).toHaveLength(1);
  expect(passages.crossed(flows, ['housing', 'stator-core', 'front-plate', 'rear-cover'], { driveAngle: 0 })).toEqual([]);
});

test('the channels are closed on the side of the stator and of the outside', () => {
  const ways = waterWays();
  const stator = shapes['stator-core']();

  expect(ways.intersect(stator).volume()).toBe(0);
  expect(ways.decompose()).toHaveLength(1);
  // Pushed outwards and inwards, they run into the wall
  expect(ways.scale([1, 1.05, 1.05]).intersect(shapes.housing()).volume()).toBeGreaterThan(1000);
  expect(ways.scale([1, 0.97, 0.97]).intersect(shapes.housing()).volume()).toBeGreaterThan(1000);
});

test('goes along the three channels, one after the other', () => {
  const along = coolantWay.map(([x]) => x);

  expect(along).toEqual([...along].sort((a, b) => a - b));
  expect(new Set(along).size).toBe(3);
});
