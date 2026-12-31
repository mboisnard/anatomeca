import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/renault-4-gtl-1128/facts.ts';
import { shapes } from '../../../src/machines/renault-4-gtl-1128/shapes/index.ts';

/** Grams per cubic centimetre. */
const [STEEL, CAST_IRON, ALUMINIUM] = [7.85, 7.2, 2.7];

/** The FIA form declares the matter and the least weight of four parts: they judge outlines that come from photos. */
test.each([
  ['connecting-rod', facts.rodMass.value, STEEL],
  ['crankshaft', facts.crankshaftMass.value, CAST_IRON],
  ['flywheel', facts.flywheelMass.value, CAST_IRON],
  ['piston', facts.pistonMass.value, ALUMINIUM],
] as const)('the %s weighs what Renault declared, within a tenth', (part, declared, density) => {
  const mass = (shapes[part]().volume() / 1000) * density;

  expect(mass / declared).toBeGreaterThan(0.9);
  expect(mass / declared).toBeLessThan(1.1);
});
