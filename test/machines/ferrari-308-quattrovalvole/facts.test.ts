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

test('every valve is open for the 244 degrees that the workshop manual draws', () => {
  const { inletOpens, inletCloses, exhaustOpens, exhaustCloses } = facts;

  expect(inletOpens.value + 180 + inletCloses.value).toBe(244);
  expect(exhaustOpens.value + 180 + exhaustCloses.value).toBe(244);
});

test('two rods fit side by side on one journal', () => {
  const play = facts.rodJournalWidth.value - 2 * facts.rodWidth.value;

  expect(play).toBeGreaterThan(0);
  expect(play).toBeLessThan(0.5);
});
