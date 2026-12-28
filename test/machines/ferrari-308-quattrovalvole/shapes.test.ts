import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import type { Vector } from '../../../src/core/vector.ts';
import { facts } from '../../../src/machines/ferrari-308-quattrovalvole/facts.ts';
import { flows } from '../../../src/machines/ferrari-308-quattrovalvole/gases.ts';
import type { PartId } from '../../../src/machines/ferrari-308-quattrovalvole/parts.ts';
import { pose } from '../../../src/machines/ferrari-308-quattrovalvole/pose.ts';
import { shapes } from '../../../src/machines/ferrari-308-quattrovalvole/shapes/index.ts';
import { InPlace, inTheWay } from '../in-place.ts';

/** Grams per cubic centimetre. */
const STEEL = 7.85;
const START = { driveAngle: 0 };

/** The FIA form declares three weights: they judge the outlines, which come from drawings. */
test.each([
  ['connecting-rod', facts.rodMass.value],
  ['crankshaft', facts.crankshaftMass.value],
  ['flywheel', facts.flywheelMass.value],
] as const)('the %s weighs what Ferrari declared, within a tenth', (part, declared) => {
  const mass = (shapes[part]().volume() / 1000) * STEEL;

  expect(mass / declared).toBeGreaterThan(0.9);
  expect(mass / declared).toBeLessThan(1.1);
});

const inPlace = new InPlace(shapes, pose);

describe.each([
  ['crankshaft-gear', 'timing-shaft', 2],
  ['timing-belt', 'timing-shaft', 2],
  ['timing-belt', 'camshaft-pulley', 2],
  ['tappet', 'camshaft', 3],
] as const)('the %s and the %s', (driver, driven, slip) => {
  test.each([0, 7, 14, 21, 28, 35, 42])('do not run into each other when the crankshaft is at %s°', (degrees) => {
    expect(inPlace.overlap([driver, driven], { driveAngle: toRadians(degrees) })).toBeLessThan(5);
  });

  test('hold each other: neither can turn alone, in either direction', () => {
    const free = inPlace.overlap([driver, driven], START);

    expect(inPlace.overlap([driver, driven], START, { slip })).toBeGreaterThan(free + 5);
    expect(inPlace.overlap([driver, driven], START, { slip: -slip })).toBeGreaterThan(free + 5);
  });
});

const CASTINGS = [
  'plenum',
  'intake-manifold',
  'cylinder-head',
  'block',
  'right-exhaust-manifold',
  'left-exhaust-manifold',
] as const;
const castings = CASTINGS.map((part) => [part, inPlace.placed(part, START)] as const);

test.each(flows.map((flow, i) => ({ ...flow, i })))('no casting stands in the way of stream $i, of $tone', ({ path }) => {
  expect(inTheWay(path, castings)).toEqual([]);
});

const DOWN: Vector = [0, -1, 0];
const BACK: Vector = [1, 0, 0];
/** Square to the side of the left head, towards the engine. */
const INWARDS: Vector = [0, Math.SQRT1_2, -Math.SQRT1_2];

/** The area is what the two faces have in common: a flange that hangs over an edge would lose a part of it. */
test.each<[PartId, PartId, Vector, number]>([
  ['block', 'lower-housing', DOWN, 37_000],
  ['timing-case', 'block', BACK, 3400],
  ['timing-case', 'lower-housing', DOWN, 1600],
  ['belt-cover', 'cylinder-head', BACK, 1700],
  ['coolant-pump', 'block', BACK, 5700],
  ['plenum', 'intake-manifold', DOWN, 12_000],
  ['intake-manifold', 'cylinder-head', DOWN, 15_000],
  ['throttle-body', 'plenum', [0, 0, 1], 1100],
  ['left-exhaust-manifold', 'cylinder-head', INWARDS, 3000],
  ['main-bearing-caps', 'block', [0, 1, 0], 4000],
  ['flywheel', 'crankshaft', [-1, 0, 0], 1900],
])('the %s rests on the %s over its whole joint', (part, support, towards, area) => {
  expect(inPlace.contact([part, support], towards, START)).toBeGreaterThan(area);
});
