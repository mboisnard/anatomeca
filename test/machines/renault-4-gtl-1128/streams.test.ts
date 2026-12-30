import { expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { aroundLiners, throughHead, throughPump, wholeCircuit } from '../../../src/machines/renault-4-gtl-1128/coolant.ts';
import { flows } from '../../../src/machines/renault-4-gtl-1128/gases.ts';
import { parts, type PartId } from '../../../src/machines/renault-4-gtl-1128/parts.ts';
import { union } from '../../../src/modelling/solid.ts';
import { passages, START } from './streams.ts';

function isPart(id: string): id is PartId {
  return id in parts;
}
const everyPart = Object.keys(parts).filter(isPart);

function allBut(...left: readonly PartId[]): PartId[] {
  return everyPart.filter((part) => !left.includes(part));
}

test.each([0, 45, 90, 180])('the coolant meets no metal on its way, with the crankshaft at %s°', (degrees) => {
  expect(passages.crossed(wholeCircuit, everyPart, { driveAngle: toRadians(degrees) })).toEqual([]);
});

test('the coolant touches the liners: only their wall stands between it and the pistons', () => {
  const liners = passages.placed('cylinder-liner', START);

  for (const flow of aroundLiners) {
    const wider = { ...flow, radius: flow.radius * 2.5 };
    expect(passages.crossed([wider], ['cylinder-liner'], START)).not.toEqual([]);
    expect(passages.enclosed(wider, union(liners, passages.placed('block', START)), START)).toBeGreaterThan(0.5);
  }
});

test('the coolant keeps a wall between itself and the outside, in the pump and in the head', () => {
  const metal = union(...(['block', 'head-gasket', 'cylinder-head', 'water-pump'] as const)
    .map((part) => passages.placed(part, START)));
  const [, ...afterTheHose] = throughPump.filter(({ carrier }) => !carrier);

  for (const flow of afterTheHose) {
    expect(passages.enclosed({ ...flow, radius: 7.5 }, metal, START)).toBeGreaterThan(0.5);
  }
  for (const flow of throughHead.slice(0, -1)) {
    expect(passages.enclosed({ ...flow, radius: 4 }, metal, START)).toBeGreaterThan(0.5);
  }
});

/** The gases are followed down into the cylinders, where the pistons and what they carry come up. */
const ON_THE_WAY = [
  'carburettor',
  'inlet-valve',
  'exhaust-valve',
  'piston',
  'piston-rings',
  'piston-pin',
  'connecting-rod',
] as const;

test('no pipe is plugged: the mixture and the gases meet nothing but the valves and the throttle', () => {
  expect(passages.crossed(flows, allBut(...ON_THE_WAY), START)).toEqual([]);
});
