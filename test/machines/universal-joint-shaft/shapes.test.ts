import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { facts } from '../../../src/machines/universal-joint-shaft/facts.ts';
import type { PartId } from '../../../src/machines/universal-joint-shaft/parts.ts';
import { pose } from '../../../src/machines/universal-joint-shaft/pose.ts';
import { shapes } from '../../../src/machines/universal-joint-shaft/shapes/index.ts';
import { union, type Solid } from '../../../src/modelling/solid.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

/** Grams per cubic centimetre. */
const STEEL = 7.85;

/** Built once: a forging takes a second. */
const built = new Map<PartId, Solid>();
function solidOf(part: PartId): Solid {
  const solid = built.get(part) ?? shapes[part]();
  built.set(part, solid);
  return solid;
}

function mass(part: PartId): number {
  return (solidOf(part).volume() / 1000) * STEEL;
}

/** Dana publishes these weights: they judge the outlines, which come from photos. */
test.each([
  ['input-yoke', facts.endYokeMass.value],
  ['tube-shaft', facts.tubeShaftMass.value],
  ['tube-yoke', facts.tubeYokeMass.value],
] as const)('the %s weighs what the catalogue says, within a tenth', (part, published) => {
  expect(mass(part) / published).toBeGreaterThan(0.9);
  expect(mass(part) / published).toBeLessThan(1.1);
});

test('the cross and its bearings weigh what the catalogue says, within a tenth', () => {
  const kit = mass('cross') + 4 * (mass('bearing-cup') + mass('needles') + mass('snap-ring'));

  expect(kit / facts.crossMass.value).toBeGreaterThan(0.9);
  expect(kit / facts.crossMass.value).toBeLessThan(1.1);
});

/** The catalogue gives how much longer than its tube a closed shaft is: 9.690 inches from joint to joint. */
test('the published lengths of the three ends add up to that of the whole shaft', () => {
  const { plugDistance, tubeShaftLength, tubeYokeLength } = facts;

  expect(Math.abs(plugDistance.value + tubeShaftLength.value + tubeYokeLength.value - 9.69 * 25.4)).toBeLessThan(0.3);
});

/** Every copy of a part where it stands at this angle, after it slipped by some degrees around its own shaft. */
function placed(part: PartId, driveAngle: number, slip = 0): Solid[] {
  const solid = solidOf(part).rotate([slip, 0, 0]);
  return [pose({ driveAngle })[part] ?? {}].flat().map((placement) => solid.transform(toMatrix(placement).elements));
}

/** Volume where two parts would be in the same place, in cubic millimetres. */
function overlap([one, other]: readonly [PartId, PartId], driveAngle: number, slip = 0): number {
  return union(...placed(one, driveAngle)).intersect(union(...placed(other, driveAngle, slip))).volume();
}

describe.each([
  ['slip-yoke', 'tube-shaft', 1.5],
  ['wheel-shaft', 'inner-race', 1.5],
  ['ball', 'inner-race', 1.5],
  ['ball', 'outer-race', 1.5],
] as const)('the %s and the %s', (one, other, slip) => {
  test.each([0, 10, 20, 30, 40, 50, 60])('leave room for each other at %s°', (degrees) => {
    expect(overlap([one, other], toRadians(degrees))).toBeLessThan(0.5);
  });

  test('hold each other: neither can turn alone, in either direction', () => {
    expect(overlap([one, other], 0, slip)).toBeGreaterThan(2);
    expect(overlap([one, other], 0, -slip)).toBeGreaterThan(2);
  });
});

/** The bend of the joints is the largest that the maker allows: the forks come very close to each other. */
test.each([5, 15, 25, 35, 55, 65, 75, 85])('the forks, the straps and the crosses never touch at %s°', (degrees) => {
  const pairs = [
    ['input-yoke', 'slip-yoke'],
    ['output-yoke', 'tube-yoke'],
    ['strap', 'slip-yoke'],
    ['strap', 'tube-yoke'],
    ['cross', 'input-yoke'],
    ['cross', 'slip-yoke'],
    ['cross', 'tube-yoke'],
    ['cross', 'output-yoke'],
  ] as const;

  for (const pair of pairs) expect(overlap(pair, toRadians(degrees))).toBeLessThan(0.5);
});
