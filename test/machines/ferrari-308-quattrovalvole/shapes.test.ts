import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import type { Vector } from '../../../src/core/vector.ts';
import { facts } from '../../../src/machines/ferrari-308-quattrovalvole/facts.ts';
import { flows } from '../../../src/machines/ferrari-308-quattrovalvole/gases.ts';
import type { PartId } from '../../../src/machines/ferrari-308-quattrovalvole/parts.ts';
import { COLLECTORS, PLENUM, portCenter } from '../../../src/machines/ferrari-308-quattrovalvole/passages.ts';
import { pose } from '../../../src/machines/ferrari-308-quattrovalvole/pose.ts';
import { shapes } from '../../../src/machines/ferrari-308-quattrovalvole/shapes/index.ts';
import { boxBetween, union, type Solid } from '../../../src/modelling/solid.ts';
import { InPlace, inTheWay } from '../in-place.ts';

/** Grams per cubic centimetre. The form gives the material of each part, p. 3. */
const [STEEL, CAST_IRON] = [7.85, 7.2];
const START = { driveAngle: 0 };

/** The FIA form declares three weights: they judge the outlines, which come from drawings. */
test.each([
  ['connecting-rod', facts.rodMass.value, STEEL],
  ['crankshaft', facts.crankshaftMass.value, STEEL],
  ['flywheel', facts.flywheelMass.value, CAST_IRON],
] as const)('the %s weighs what Ferrari declared, within a tenth', (part, declared, density) => {
  const mass = (shapes[part]().volume() / 1000) * density;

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

/** The air around a part once its openings are plugged, then each volume of air caught inside. */
function airAround(part: PartId, plugs: readonly Solid[]): number[] {
  return boxBetween([-450, -350, -450], [450, 600, 450]).subtract(union(inPlace.placed(part, START), ...plugs))
    .decompose()
    .map((air) => air.volume())
    .sort((a, b) => b - a);
}

test.each([
  ['left-exhaust-manifold', 5, 135, COLLECTORS.left],
  ['right-exhaust-manifold', 1, -135, COLLECTORS.right],
] as const)('the %s does not leak: plugged, it holds one volume', (part, cylinder, lean, { outlet: [x, y, z] }) => {
  const [, up, out] = portCenter('exhaust', cylinder);
  const headFace = boxBetween([-250, -10, -30], [250, 0.2, 30]).rotate([lean, 0, 0]).translate([0, up, out]);
  const outlet = boxBetween([x - 1, y - 60, z - 60], [x + 1, y + 60, z + 60]);

  const [, inside = 0, ...others] = airAround(part, [headFace, outlet]);

  // Four tubes of at least 200 mm
  expect(inside).toBeGreaterThan(4 * Math.PI * 16 ** 2 * 200);
  expect(Math.max(0, ...others)).toBeLessThan(100);
});

test('the intake manifolds do not leak: plugged, they hold eight volumes, one for each cylinder', () => {
  const [, face] = portCenter('inlet', 1);
  const headFaces = boxBetween([-250, face - 10, -200], [250, face + 0.3, 200]);
  const chamber = boxBetween([-250, PLENUM.bottom - 0.5, -200], [250, PLENUM.bottom + 10, 200]);

  const [, ...pipes] = airAround('intake-manifold', [headFaces, chamber]).filter((volume) => volume > 100);

  expect(pipes).toHaveLength(8);
  expect(Math.min(...pipes)).toBeGreaterThan(Math.PI * 19 ** 2 * 120);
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
  ['flywheel-housing', 'block', [-1, 0, 0], 20_000],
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
