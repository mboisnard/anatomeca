import { expect, test } from 'vitest';
import { chamberHeight } from '../../../src/core/mechanisms/slider-crank.ts';
import { facts } from '../../../src/machines/audi-a8-cxya/facts.ts';

test('the bore and the stroke of eight cylinders give the declared displacement', () => {
  const computed = (8 * Math.PI * facts.bore.value ** 2 * facts.stroke.value) / 4 / 1000;

  expect(computed).toBeCloseTo(facts.displacement.value, 0);
});

test('the gas is squeezed as many times as declared', () => {
  const crank = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
  const [top, bottom] = [0, Math.PI].map((angle) => chamberHeight(crank, facts.compressionRatio.value, angle));

  expect((bottom ?? NaN) / (top ?? NaN)).toBeCloseTo(11, 9);
});

test('two neighbours leave a wall of metal between them, whatever the error on their distance', () => {
  expect(facts.cylinderSpacing.value - facts.cylinderSpacing.tolerance).toBeGreaterThan(facts.bore.value);
});
