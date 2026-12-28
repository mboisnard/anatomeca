import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/gm-thm400-cucv/facts.ts';

test('two planets, side by side with the sun, reach the ring', () => {
  expect(facts.sunTeeth.value + 2 * facts.planetTeeth.value).toBe(facts.ringTeeth.value);
});

test('the planets fit between the teeth at equal distances', () => {
  expect((facts.sunTeeth.value + facts.ringTeeth.value) % facts.planets.value).toBe(0);
});

/** No document of the maker gives the teeth: this is what makes the count of the specialist site credible. */
test('no count close to this one gives the four ratios of the Army with four planets', () => {
  const [first, second, reverse] = [facts.firstRatio.value, facts.secondRatio.value, facts.reverseRatio.value];
  const counts = range(34, 46).flatMap((sun) => range(68, 98).map((ring) => ({ sun, ring })));
  const possible = counts.filter(({ sun, ring }) => (
    twoDecimals(2 + sun / ring) === first
    && twoDecimals(1 + sun / ring) === second
    && twoDecimals(ring / sun) === reverse
    && (ring - sun) % 2 === 0
    && (ring + sun) % facts.planets.value === 0));

  expect(possible).toEqual([{ sun: facts.sunTeeth.value, ring: facts.ringTeeth.value }]);
});

function range(from: number, to: number): number[] {
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

function twoDecimals(value: number): number {
  return Math.round(value * 100) / 100;
}
