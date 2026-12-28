import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/volkswagen-beetle-1302-s/facts.ts';

const BORE_AREA = (Math.PI * facts.bore.value ** 2) / 4;

test('the bore and the stroke of four cylinders give the declared displacement', () => {
  expect((4 * BORE_AREA * facts.stroke.value) / 1000).toBeCloseTo(facts.displacement.value, -1);
});

test('the declared volume above the piston gives nearly the declared ratio', () => {
  const swept = facts.displacement.value / 4;

  expect((swept + facts.chamberVolume.value) / facts.chamberVolume.value).toBeCloseTo(7.34, 2);
  expect(facts.compressionRatio.value).toBe(7.5);
});

/** By hand: 62.46 - 49 = 13.46 cm³, over the 57.41 cm² of the piston. */
test('what the head does not hold is left between the piston and the end of its cylinder', () => {
  const left = (facts.chamberVolume.value - facts.headVolume.value) * 1000;

  expect(left / BORE_AREA).toBeCloseTo(facts.crownGap.value, 1);
});

/** One metric horsepower is 735.5 watts, and one kilogram pulls with 9.807 newtons. */
test('the old units of the form become those of today', () => {
  expect(50 * 0.7355).toBeCloseTo(facts.power.value, 1);
  expect(10.8 * 9.807).toBeCloseTo(facts.torque.value, 0);
});

test.each([
  ['inlet', facts.inletCamReach, facts.inletLift],
  ['exhaust', facts.exhaustCamReach, facts.exhaustLift],
] as const)('the rocker makes the %s valve move more than its lobe, by the ratio', (_, reach, lift) => {
  const lobe = reach.value - facts.camBaseRadius.value;

  expect((lift.value + facts.valveClearance.value) / lobe).toBeCloseTo(facts.rockerRatio.value, 1);
});

test('two neighbours leave room for metal and air between them, whatever the error on their distance', () => {
  const { value, tolerance } = facts.cylinderSpacing;

  expect(value - tolerance).toBeGreaterThan(facts.bore.value + 20);
});

test('the two valves of a cylinder open inside its bore, without touching each other', () => {
  const [inlet, exhaust] = [facts.inletDiameter.value / 2, facts.exhaustDiameter.value / 2];

  expect(facts.inletValveOffset.value + inlet).toBeLessThan(facts.bore.value / 2);
  expect(facts.exhaustValveOffset.value + exhaust).toBeLessThan(facts.bore.value / 2);
  expect(facts.inletValveOffset.value + facts.exhaustValveOffset.value).toBeGreaterThan(inlet + exhaust);
});
