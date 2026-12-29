import { describe, expect, test } from 'vitest';
import { pitchRadius, type Pulley } from '../../src/core/mechanisms/belt.ts';
import { chainAround, chainLinks, WIDE, type ChainDrive, type Rail } from '../../src/core/mechanisms/chain.ts';
import { chainLink, chainSprocket } from '../../src/modelling/chain.ts';
import { union, type Solid } from '../../src/modelling/solid.ts';
import { toMatrix } from '../../src/viewer/placement.ts';

/** Three eighths of an inch, a common pitch. */
const PITCH = 9.525;

function sprocket(teeth: number, x: number, y: number): Pulley {
  return { center: [x, y], radius: pitchRadius(teeth, PITCH) };
}

/** A camshaft above its crankshaft, and no guide. Then two camshafts above it, with a guide on the side that pulls. */
const SHORT = { teeth: [17, 34], sprockets: [sprocket(17, 0, 0), sprocket(34, 0, 151)] };
const LONG = { teeth: [20, 40, 40], sprockets: [sprocket(20, 0, 0), sprocket(40, -70, 260), sprocket(40, 70, 260)] };
const LOOPS = {
  short: { ...SHORT, chain: chainAround({ ...SHORT, pitch: PITCH, links: 58, loose: 1, travel: 30 }) },
  long: { ...LONG, chain: chainAround({ ...LONG, pitch: PITCH, links: 104, loose: 2, tight: 0, travel: 60 }) },
};

/** Between the middles of a link and of the next one, all around the loop. */
function gapsOf(chain: ChainDrive, travel: number): number[] {
  const middles = chainLinks(chain, 0, travel).map(({ position: [, y, z] = [0, NaN, NaN] }) => [y, z] as const);
  return middles.map(([y, z], i) => {
    const [nextY, nextZ] = middles[(i + 1) % middles.length] ?? [NaN, NaN];
    return Math.hypot(nextY - y, nextZ - z);
  });
}

/** From the centre of a rail to the closest point of the chain. */
function reach({ center: [x, y] }: Rail, { path }: ChainDrive): number {
  const points = Array.from({ length: 4000 }, (_, i) => path.at((i / 4000) * path.length).position);
  return Math.min(...points.map(([toX, toY]) => Math.hypot(toX - x, toY - y)));
}

describe.each(Object.entries(LOOPS))('the %s chain', (_, { chain, teeth, sprockets }) => {
  test.each([0, 2, 4.7, 40])('closes its loop once it has run %s mm', (travel) => {
    const gaps = gapsOf(chain, travel);

    // Around a wheel, the straight way from one link to the next is a little shorter than the arc
    expect(Math.max(...gaps)).toBeLessThan(PITCH + 1e-6);
    expect(Math.min(...gaps)).toBeGreaterThan(PITCH - 0.1);
  });

  test('has one link in two around its neighbours, up to the last one', () => {
    const widths = chainLinks(chain, 0, 0).map(({ scale: [width] = [1] }) => width);

    expect(widths).toEqual(widths.map((_width, i) => (i % 2 === 0 ? 1 : WIDE)));
    expect(widths.at(-1)).toBe(WIDE);
  });

  test('slides on its rails', () => {
    const rails = [chain.tensioner, ...chain.guide ? [chain.guide] : []];

    const bends = rails.map((rail) => reach(rail, chain) / rail.radius);

    expect(Math.min(...bends)).toBeCloseTo(1, 4);
    expect(Math.max(...bends)).toBeCloseTo(1, 4);
  });

  const roller = 2.4;
  const wheels = teeth.map((count, i) => chainSprocket({
    teeth: count,
    radius: pitchRadius(count, PITCH),
    roller,
    gapAt: chain.pins[i] ?? NaN,
  }, -2, 2));
  const link = chainLink({ pitch: PITCH, height: 3.7, inside: 2.7, outside: 3.6, pin: 2 });

  /** What the chain and its sprockets would share, once it has run this far and they are late by a share of a tooth. */
  function clash(travel: number, late = 0): number {
    const links: Solid = union(...chainLinks(chain, 0, travel).map((placement) => (
      link.transform(toMatrix(placement).elements))));
    return Math.max(...sprockets.map(({ center: [z, y], radius }, i) => {
      const angle = (travel - late * PITCH) / radius;
      const placement = { position: [0, y, z], rotation: { axis: [1, 0, 0], angle } } as const;
      return wheels[i]?.transform(toMatrix(placement).elements).intersect(links).volume() ?? NaN;
    }));
  }

  test.each([0, 2, 4.7, 40])('sits between the teeth once it has run %s mm', (travel) => {
    expect(clash(travel)).toBeLessThan(1);
  });

  test('cannot slip: half a tooth late, its pins would be inside the teeth', () => {
    expect(clash(0, 0.5)).toBeGreaterThan(20);
  });
});

test('a short chain does without a guide', () => {
  expect(LOOPS.short.chain.guide).toBeUndefined();
  expect(LOOPS.long.chain.guide).toBeDefined();
});

test.each([40, 80])('%s links do not go around the short loop', (links) => {
  expect(() => chainAround({ ...SHORT, pitch: PITCH, links, loose: 1, travel: 30 })).toThrow(RangeError);
});
