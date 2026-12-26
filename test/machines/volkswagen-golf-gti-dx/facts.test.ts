import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/volkswagen-golf-gti-dx/facts.ts';

test('the bore and the stroke give the declared displacement', () => {
  expect(facts.computedDisplacement.value).toBe(facts.displacement.value);
});
