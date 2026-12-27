import { describe, expect, test } from 'vitest';
import type { Flow } from '../../../src/core/story.ts';
import { deckHeight, headFace } from '../../../src/machines/volkswagen-golf-gti-dx/layout.ts';
import { toCamshaft, toCrankshaft, wholeLoop } from '../../../src/machines/volkswagen-golf-gti-dx/oil.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { union } from '../../../src/modelling/solid.ts';
import { crossed, enclosed, placed } from './streams.ts';

const CLOSE_TO_THE_OIL: readonly PartId[] = [
  'block',
  'crankshaft',
  'main-bearing-caps',
  'connecting-rod',
  'piston',
  'oil-sump',
  'head-gasket',
  'cylinder-head',
  'camshaft',
  'tappet',
  'valve-spring',
  'inlet-valve',
  'exhaust-valve',
  'camshaft-cover',
  'intermediate-shaft',
  'distributor-rotor',
  'distributor',
  'oil-filter',
  'coolant-pump',
  'alternator',
  'exhaust-manifold',
];

test.each([0, 45, 90, 135, 180, 270])('the oil meets no metal on its way, with the crankshaft at %s°', (degrees) => {
  expect(crossed(wholeLoop, CLOSE_TO_THE_OIL, degrees)).toEqual([]);
});

describe('the drilled passages', () => {
  const metal = union(placed('block', 0), placed('head-gasket', 0), placed('cylinder-head', 0));

  test('keep a wall all along the way to the bearings, except where they meet', () => {
    const drilled = [...toCrankshaft.filter(({ carrier }) => !carrier), ...toCamshaft];

    for (const flow of drilled) expect(enclosed(flow, metal)).toBeGreaterThan(0.75);
  });
});

test('one bore takes the oil up through the head gasket, and three bring it back', () => {
  function crossesGasket({ path }: Flow): boolean {
    const heights = path.map(([, y]) => y);
    return Math.min(...heights) < deckHeight && Math.max(...heights) > headFace;
  }

  const crossing = wholeLoop.filter(crossesGasket);
  const climbing = crossing.filter(({ path }) => (path[0]?.[1] ?? NaN) < deckHeight);

  expect(climbing).toHaveLength(1);
  expect(toCamshaft).toContain(climbing[0]);
  expect(crossing).toHaveLength(4);
});
