import { expect, test } from 'vitest';
import { carrierTurn, planetTurn } from '../../src/core/mechanisms/planetary.ts';

const SET = { sun: 30, planet: 15, ring: 60 };

test('a set whose sun and ring turn together turns as one block', () => {
  expect(carrierTurn(SET, 1, 1)).toBeCloseTo(1, 12);
  expect(planetTurn(SET, 1, 1)).toBeCloseTo(0, 12);
});

test('around a sun that is held, the carrier follows the ring more slowly', () => {
  expect(carrierTurn(SET, 0, 1.5)).toBeCloseTo(1, 12);
});

test('behind a carrier that is held, the ring goes the other way', () => {
  expect(carrierTurn(SET, 1, -0.5)).toBeCloseTo(0, 12);
});

test('a planet rolls on the sun and on the ring without sliding', () => {
  const [sun, ring] = [0.7, -0.3];
  const carrier = carrierTurn(SET, sun, ring);
  const planet = planetTurn(SET, sun, carrier);

  expect(planet * SET.planet).toBeCloseTo(-(sun - carrier) * SET.sun, 12);
  expect(planet * SET.planet).toBeCloseTo((ring - carrier) * SET.ring, 12);
});
