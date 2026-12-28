import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/gm-thm400-cucv/facts.ts';

test('two planets, side by side with the sun, reach the ring', () => {
  expect(facts.sunTeeth.value + 2 * facts.planetTeeth.value).toBe(facts.ringTeeth.value);
});

test('the planets fit between the teeth at equal distances', () => {
  expect((facts.sunTeeth.value + facts.ringTeeth.value) % facts.planets.value).toBe(0);
});
