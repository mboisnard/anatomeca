import { describe, expect, test } from 'vitest';
import { facts } from '../../../src/machines/morris-mini-minor-848/facts.ts';

const BORE_AREA = (Math.PI * facts.bore.value ** 2) / 4;

test('the bore and the stroke of four cylinders give the declared displacement', () => {
  // By hand: 31.11 cm² by 6.826 cm, four times: 849.5 cm³, for 848 declared
  const swept = (4 * BORE_AREA * facts.stroke.value) / 1000;

  expect(swept).toBeCloseTo(849.5, 1);
  expect(Math.abs(swept - facts.displacement.value) / swept).toBeLessThan(0.002);
});

test('the rod of the MG Metro brings the piston level with the declared block', () => {
  const crown = facts.stroke.value / 2 + facts.rodLength.value + facts.pistonPinToCrown.value;

  // By hand: 34.13 + 146.05 + 38 = 218.18, for a block of 218.4
  expect(crown).toBeCloseTo(218.18, 2);
  expect(facts.blockHeight.value - crown).toBeGreaterThan(0);
  expect(facts.blockHeight.value - crown).toBeLessThan(0.5);
});

test('the declared ratio leaves room for the gasket under the declared chamber', () => {
  // By hand: a quarter of 849.5 is 212.4 cm³, and 212.4 / 7.3 = 29.1 cm³ are left above the piston
  const left = (BORE_AREA * facts.stroke.value) / 1000 / (facts.compressionRatio.value - 1);
  const gasket = (BORE_AREA * facts.gasketThickness.value) / 1000;

  expect(left).toBeCloseTo(29.1, 1);
  expect(facts.chamberVolume.value + gasket).toBeLessThan(left);
});

/** One brake horsepower is 745.7 watts, and one pound-foot is 1.3558 newton metres. */
test('the old units of the form become those of today', () => {
  expect(34 * 0.7457).toBeCloseTo(facts.power.value, 1);
  expect(44 * 1.3558).toBeCloseTo(facts.torque.value, 1);
});

test('the metal between the bores of the sister engine gives the spacing of a pair', () => {
  expect(64.58 + 6.5).toBeCloseTo(facts.pairSpacing.value, 2);
  // The smaller bores of this engine leave 8.14 mm, and the coolant passes in the middle only
  expect(facts.pairSpacing.value - facts.bore.value).toBeCloseTo(8.14, 2);
  expect(facts.middleSpacing.value).toBeGreaterThan(facts.pairSpacing.value + 5);
});

test('the rocker makes the valve move more than the lobe, by the ratio', () => {
  const camLift = facts.camReach.value - facts.camBaseRadius.value;

  expect(camLift).toBeCloseTo(6.04, 2);
  // The clearance is lost before the valve moves: 7.24 + 0.3, or 7.14 + 0.3 on the form of 1966
  expect((facts.valveLift.value + facts.valveClearance.value) / camLift).toBeCloseTo(facts.rockerRatio.value, 2);
  expect(Math.abs((7.14 + 0.3) / camLift - facts.rockerRatio.value)).toBeLessThan(0.02);
});

describe('the valves of the photos', () => {
  test('stand side by side without touching each other', () => {
    const [inlet, exhaust] = [facts.inletDiameter.value / 2, facts.exhaustDiameter.value / 2];

    expect(facts.outerExhaustValve.value - facts.outerInletValve.value).toBeGreaterThan(inlet + exhaust);
    expect(facts.outerInletValve.value - facts.innerInletValve.value).toBeGreaterThan(2 * inlet);
    expect(facts.innerInletValve.value - facts.innerExhaustValve.value).toBeGreaterThan(inlet + exhaust);
    expect(2 * facts.innerExhaustValve.value).toBeGreaterThan(2 * exhaust);
  });

  test('are larger than the holes that they close', () => {
    expect(facts.inletDiameter.value).toBeGreaterThan(facts.inletSeatDiameter.value);
    expect(facts.exhaustDiameter.value).toBeGreaterThan(facts.exhaustSeatDiameter.value);
  });
});

test('the gears under the engine reach from one shaft to the next with teeth of one size', () => {
  const { primaryGearTeeth, idlerGearTeeth, inputGearTeeth, primaryToIdler } = facts;
  const module = (2 * primaryToIdler.value) / (primaryGearTeeth.value + idlerGearTeeth.value);

  // On the cut engine, the primary gear and the idler touch 37.6 mm under the axis of the crankshaft
  expect(Math.abs((module * primaryGearTeeth.value) / 2 - 37.6)).toBeLessThan(2);
  expect(inputGearTeeth.value).toBe(primaryGearTeeth.value);
});

test('the lobes and the big ends do not touch, although the camshaft is close to the crankshaft', () => {
  const apart = Math.hypot(facts.camshaftHeight.value, facts.camshaftOffset.value);
  // The crank pin at its furthest, with a big end that is half as wide again as its pin
  const bigEnd = facts.stroke.value / 2 + facts.bigEndBearingDiameter.value * 0.75;

  expect(apart).toBeGreaterThan(bigEnd + facts.camReach.value);
});
