import { expect, test } from 'vitest';
import { chamberHeight } from '../../../src/core/mechanisms/slider-crank.ts';
import { facts, lobeLift } from '../../../src/machines/renault-4-gtl-1128/facts.ts';

const BORE_AREA = (Math.PI * facts.bore.value ** 2) / 4;

test('the bore and the stroke of four cylinders give the declared displacement', () => {
  expect((4 * BORE_AREA * facts.stroke.value) / 1000).toBeCloseTo(facts.displacement.value, 0);
});

test('the piston comes level with the block, so that the gasket and the hollow of the head make the chamber', () => {
  expect(facts.stroke.value / 2 + facts.rodLength.value + facts.pistonPinToCrown.value).toBe(facts.blockHeight.value);

  // By hand: 38.48 cm² under a gasket of 1.2 mm hold 4.6 cm³
  const chamber = facts.headVolume.value + (BORE_AREA * facts.gasketThickness.value) / 1000;
  expect(chamber).toBeCloseTo(facts.chamberVolume.value, 0);
});

test('the declared chamber gives the declared ratio', () => {
  const swept = facts.displacement.value / 4;
  const crank = { crankRadius: facts.stroke.value / 2, rodLength: facts.rodLength.value };
  const [top, bottom] = [0, Math.PI].map((angle) => chamberHeight(crank, facts.compressionRatio.value, angle));

  expect((swept + facts.chamberVolume.value) / facts.chamberVolume.value).toBeCloseTo(facts.compressionRatio.value, 1);
  expect((bottom ?? NaN) / (top ?? NaN)).toBeCloseTo(9.5, 9);
});

/** One metric horsepower is 735.5 watts, and one kilogram pulls with 9.807 newtons. */
test('the old units of the enthusiasts become those of today', () => {
  expect(34 * 0.7355).toBeCloseTo(facts.power.value, 0);
  expect(7.6 * 9.807).toBeCloseTo(facts.torque.value, 0);
});

test('the rocker makes the valve move more than the lobe, by the ratio', () => {
  const { valveLift, timingClearance, camLift, rockerRatio } = facts;

  expect((valveLift.value + timingClearance.value) / camLift.value).toBeCloseTo(rockerRatio.value, 3);
});

test('the lobe is as high as it is wide, plus its lift, and the table reaches this lift', () => {
  const { camHeight, camWidth, camLift } = facts;

  expect(Math.abs(camHeight.value - camWidth.value - camLift.value)).toBeLessThan(0.1);
  expect(Math.max(...lobeLift.points.map(([, lift]) => lift))).toBe(camLift.value);
});

test('two neighbours leave room for their liners and the coolant between them', () => {
  expect(facts.cylinderSpacing.value - facts.bore.value).toBe(15);
});

test('the two valves of a cylinder fit side by side, without touching each other', () => {
  const [inlet, exhaust] = [facts.inletDiameter.value / 2, facts.exhaustDiameter.value / 2];

  expect(facts.inletValveOffset.value + facts.exhaustValveOffset.value).toBeGreaterThan(inlet + exhaust);
  expect(facts.inletValveOffset.value + inlet).toBeLessThan(facts.bore.value / 2);
  expect(facts.exhaustValveOffset.value + exhaust).toBeLessThan(facts.bore.value / 2);
});
