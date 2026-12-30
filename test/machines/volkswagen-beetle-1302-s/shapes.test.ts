import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { facts } from '../../../src/machines/volkswagen-beetle-1302-s/facts.ts';
import { CYLINDER_END } from '../../../src/machines/volkswagen-beetle-1302-s/layout.ts';
import type { PartId } from '../../../src/machines/volkswagen-beetle-1302-s/parts.ts';
import { pose } from '../../../src/machines/volkswagen-beetle-1302-s/pose.ts';
import { chamber } from '../../../src/machines/volkswagen-beetle-1302-s/shapes/head.ts';
import { shapes } from '../../../src/machines/volkswagen-beetle-1302-s/shapes/index.ts';
import { InPlace } from '../in-place.ts';

/** Grams per cubic centimetre. */
const [STEEL, CAST_IRON, LIGHT_ALLOY] = [7.85, 7.2, 2.7];

function kilograms(part: PartId, density: number): number {
  return shapes[part]().volume() * density * 1e-6;
}

/** The form declares four weights: they judge the outlines, which come from photos. */
describe('each part weighs what Volkswagen declared, within a tenth', () => {
  test.each([
    ['crankshaft', kilograms('crankshaft', STEEL), facts.crankshaftMass],
    ['flywheel', kilograms('flywheel', STEEL), facts.flywheelMass],
    ['rod', kilograms('connecting-rod', STEEL), facts.rodMass],
    [
      'piston, with its pin and its rings',
      kilograms('piston', LIGHT_ALLOY) + kilograms('piston-pin', STEEL) + kilograms('piston-rings', CAST_IRON),
      facts.pistonMass,
    ],
  ] as const)('the %s', (_, drawn, declared) => {
    expect(drawn / declared.value).toBeGreaterThan(0.9);
    expect(drawn / declared.value).toBeLessThan(1.1);
  });
});

test('the hollow of a head holds what the form of the sister engine gives', () => {
  const hollow = chamber(1).trimByPlane([0, 0, 1], CYLINDER_END).volume() / 1000;

  expect(hollow).toBeCloseTo(facts.headVolume.value, 0);
});

test('a pushrod is as long as the one of the parts catalogue', () => {
  const [from, to] = [shapes.pushrod().boundingBox().min[1], shapes.pushrod().boundingBox().max[1]];

  expect(Math.abs(to - from - facts.pushrodLength.value)).toBeLessThan(0.5);
});

const inPlace = new InPlace(shapes, pose);

describe.each([
  ['crankshaft-gears', 'camshaft-gear', 2],
  ['tappet', 'camshaft', 4],
] as const)('the %s and the %s', (driver, driven, slip) => {
  test.each([0, 7, 14, 21, 28, 35, 42])('do not run into each other with the crankshaft at %s°', (degrees) => {
    expect(inPlace.overlap([driver, driven], { driveAngle: toRadians(degrees) })).toBeLessThan(5);
  });

  test('hold each other: neither can turn alone', () => {
    const start = { driveAngle: toRadians(100) };
    const free = inPlace.overlap([driver, driven], start);
    const pushed = [slip, -slip].map((by) => inPlace.overlap([driver, driven], start, { slip: by }));

    expect(Math.max(...pushed)).toBeGreaterThan(free + 5);
  });
});
