import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import type { Flow } from '../../../src/core/story.ts';
import { deckHeight, headFace } from '../../../src/machines/volkswagen-golf-gti-dx/layout.ts';
import { toCamshaft, toCrankshaft, wholeLoop } from '../../../src/machines/volkswagen-golf-gti-dx/oil.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { pose } from '../../../src/machines/volkswagen-golf-gti-dx/pose.ts';
import { shapes } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import { union, type Solid } from '../../../src/modelling/solid.ts';
import { tube } from '../../../src/modelling/tube.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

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
const solids = new Map(CLOSE_TO_THE_OIL.map((part) => [part, shapes[part]()]));

/** Where the drops go. The view draws them along the same curve, and they fill four fifths of the passage. */
function stream({ path, radius, carrier }: Flow, driveAngle: number, wider = 0.8): Solid {
  const solid = tube(path, { radius: radius * wider, steps: 120, sides: 10 });
  const [placement = {}] = carrier === 'crankshaft' ? [pose({ driveAngle }).crankshaft ?? []].flat() : [];
  return solid.transform(toMatrix(placement).elements);
}

function placed(part: PartId, driveAngle: number): Solid {
  const solid = solids.get(part) ?? shapes[part]();
  return union(...[pose({ driveAngle })[part] ?? {}].flat()
    .map((placement) => solid.transform(toMatrix(placement).elements)));
}

/** Round holes are made of flat faces: a few cubic millimetres of a drop can touch them. */
const FACETS = 12;

test.each([0, 45, 90, 135, 180, 270])('the oil meets no metal on its way, with the crankshaft at %s°', (degrees) => {
  const angle = toRadians(degrees);
  const parts = CLOSE_TO_THE_OIL.map((part) => [part, placed(part, angle)] as const);

  const hits = wholeLoop.flatMap((flow, index) => {
    const drops = stream(flow, angle);
    return parts.map(([part, solid]) => ({ index, part, volume: Math.round(drops.intersect(solid).volume()) }))
      .filter(({ volume }) => volume > FACETS);
  });

  expect(hits).toEqual([]);
});

describe('the drilled passages', () => {
  const metal = union(...(['block', 'head-gasket', 'cylinder-head'] as const).map((part) => placed(part, 0)));

  /** How much of a sleeve around the passage is metal, from 0 to 1. */
  function closed(flow: Flow): number {
    const sleeve = stream(flow, 0, 1.4).subtract(stream(flow, 0, 1.15));
    return sleeve.intersect(metal).volume() / sleeve.volume();
  }

  test('keep a wall all along the way to the bearings, except where they meet', () => {
    const drilled = [...toCrankshaft.filter(({ carrier }) => !carrier), ...toCamshaft];

    for (const flow of drilled) expect(closed(flow)).toBeGreaterThan(0.75);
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
