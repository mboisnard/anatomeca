import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import { shapes } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';

/** Grams per cubic centimetre. */
const [STEEL, ALUMINIUM] = [7.85, 2.7];

/** The FIA form declares four minimum weights: they judge the outlines, which come from photos. */
test.each([
  ['connecting-rod', facts.rodMass.value, STEEL],
  ['crankshaft', facts.crankshaftMass.value, STEEL],
  ['flywheel', facts.flywheelMass.value, STEEL],
  ['piston', facts.pistonMass.value, ALUMINIUM],
] as const)('the %s weighs what Volkswagen declared, within a tenth', (part, declared, density) => {
  const mass = (shapes[part]().volume() / 1000) * density;

  expect(mass / declared).toBeGreaterThan(0.9);
  expect(mass / declared).toBeLessThan(1.1);
});
