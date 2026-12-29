import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/nissan-leaf-em61/facts.ts';

/** Of the usual magnets made of neodymium, iron and boron, in grams per cubic millimetre. */
const LIGHTEST = 0.0074;
const HEAVIEST = 0.0077;

test('the teeth give the ratio that Nissan publishes', () => {
  const first = facts.intermediateWheelTeeth.value / facts.motorPinionTeeth.value;
  const second = facts.ringTeeth.value / facts.outputPinionTeeth.value;

  expect(first * second).toBeCloseTo(facts.totalRatio.value, 4);
});

test('the rotor turns in the stator without touching it', () => {
  expect((facts.statorBore.value - facts.rotorDiameter.value) / 2).toBeCloseTo(facts.airGap.value, 9);
});

test('the magnets weigh what the laboratory weighed', () => {
  const { largeMagnetWidth, largeMagnetThickness, smallMagnetWidth, smallMagnetThickness } = facts;
  const large = largeMagnetWidth.value * largeMagnetThickness.value;
  const small = smallMagnetWidth.value * smallMagnetThickness.value;
  const volume = (large + 2 * small) * facts.magnetLength.value * (facts.magnets.value / 3);
  const density = (facts.magnetMass.value * 1000) / volume;

  expect(density).toBeGreaterThan(LIGHTEST);
  expect(density).toBeLessThan(HEAVIEST);
});

test('one large and two small magnets per pole fill the length of the rotor', () => {
  const rows = facts.magnets.value / facts.poles.value / 3;

  expect(rows).toBe(18);
  expect(rows * facts.magnetLength.value).toBeLessThan(facts.rotorLength.value);
  expect((rows + 1) * facts.magnetLength.value).toBeGreaterThan(facts.rotorLength.value);
});

test('the field runs ahead of the magnets by what the angle of the current gives', () => {
  // The voltage of the magnets is a quarter of a period ahead of them
  const ahead = 90 + facts.currentLead.value;

  expect(ahead / (facts.poles.value / 2)).toBe(facts.fieldLead.value);
});

test('a coil reaches from one pole to the next', () => {
  expect(facts.coilSpan.value).toBe(facts.slots.value / facts.poles.value);
});

test('the three channels fit side by side in the jacket and in its wall', () => {
  const wall = (facts.jacketDiameter.value - facts.statorDiameter.value) / 2;

  expect(3 * facts.channelWidth.value).toBeLessThan(facts.statorLength.value);
  expect(facts.channelHeight.value).toBeLessThan(wall);
});
