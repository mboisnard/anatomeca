import { expect, test } from 'vitest';
import { chamberHeight } from '../../../src/core/mechanisms/slider-crank.ts';
import { facts } from '../../../src/machines/ferrari-308-quattrovalvole/facts.ts';

test('the bore and the stroke of eight cylinders give the declared displacement', () => {
  const computed = (8 * Math.PI * facts.bore.value ** 2 * facts.stroke.value) / 4 / 1000;

  expect(computed).toBeCloseTo(facts.displacement.value, 1);
});

test('the gas is squeezed as many times as declared', () => {
  const crank = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
  const [top, bottom] = [0, Math.PI].map((angle) => chamberHeight(crank, facts.compressionRatio.value, angle));

  expect((bottom ?? NaN) / (top ?? NaN)).toBeCloseTo(9.2, 9);
});
