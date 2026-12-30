import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import type { Flow } from '../../../src/core/story.ts';
import { overCylinders, overHeads, overOil } from '../../../src/machines/volkswagen-beetle-1302-s/air.ts';
import { flows } from '../../../src/machines/volkswagen-beetle-1302-s/gases.ts';
import { DRILLING, TO_THE_COOLER } from '../../../src/machines/volkswagen-beetle-1302-s/oil-ways.ts';
import { toBearings, wholeLoop } from '../../../src/machines/volkswagen-beetle-1302-s/oil.ts';
import { parts, type PartId } from '../../../src/machines/volkswagen-beetle-1302-s/parts.ts';
import { union } from '../../../src/modelling/solid.ts';
import { passages, START } from './streams.ts';

function isPart(id: string): id is PartId {
  return id in parts;
}
const everyPart = Object.keys(parts).filter(isPart);

function allBut(...left: readonly PartId[]): PartId[] {
  return everyPart.filter((part) => !left.includes(part));
}

/** The air fills all the space between the parts: only the middle of each stream has to stay clear. */
function middleOf(streams: readonly Flow<PartId>[]): Flow<PartId>[] {
  return streams.map((flow) => ({ ...flow, radius: flow.radius / 4 }));
}

test('the oil meets no metal but the gears of its pump', () => {
  expect(passages.crossed(wholeLoop, allBut('oil-pump-gears'), START)).toEqual([]);
});

test.each([90, 180, 270])('the oil stays clear of what moves, with the crankshaft at %s°', (degrees) => {
  const moving = ['crankshaft', 'connecting-rod', 'camshaft', 'camshaft-gear', 'tappet', 'pushrod'] as const;
  // The oil inside a rod moves with it by less than the hole is wide
  const outside = wholeLoop.filter(({ radius }) => radius !== 2.2);

  expect(passages.crossed(outside, moving, { driveAngle: toRadians(degrees) })).toEqual([]);
});

test('the oil under pressure keeps a wall all along its way, except where two drillings meet', () => {
  const metal = union(...(['right-crankcase', 'left-crankcase', 'oil-cooler', 'main-bearings', 'oil-pump'] as const)
    .map((part) => passages.placed(part, START)));
  const toTheCooler: Flow<PartId> = { tone: 'oil', path: TO_THE_COOLER, radius: DRILLING, amountAt: () => 1 };

  for (const flow of [toTheCooler, ...toBearings]) {
    expect(passages.enclosed(flow, metal, START)).toBeGreaterThan(0.75);
  }
});

describe('the air of the fan', () => {
  test.each([
    ['the cylinders', overCylinders],
    ['the heads', overHeads],
    ['the oil cooler', overOil],
  ] as const)('reaches %s without crossing a part', (_, streams) => {
    expect(passages.crossed(middleOf(streams), allBut('cooling-fan'), START)).toEqual([]);
  });
});

const CLOSED_BY_DESIGN = ['carburettor', 'inlet-valve', 'exhaust-valve'] as const;

test('no pipe is plugged: the mixture and the gases meet nothing but the valves and the throttle', () => {
  const middle = flows.map(({ tone, path, radius, amountAt }) => ({ tone, path, amountAt, radius: radius * 0.6 }));

  expect(passages.crossed(middle, allBut(...CLOSED_BY_DESIGN), START)).toEqual([]);
});
