import { expect, test } from 'vitest';
import { verdictOf } from '../../tools/links.ts';

test.each([
  [200, 'alive'],
  [404, 'dead'],
  [410, 'dead'],
  [403, 'unknown'],
  [429, 'unknown'],
  [503, 'unknown'],
  [null, 'unknown'],
] as const)('a document that answers %s is %s', (status, verdict) => {
  expect(verdictOf(status)).toBe(verdict);
});
