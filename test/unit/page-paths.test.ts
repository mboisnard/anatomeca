import { expect, test } from 'vitest';
import { pagePaths } from '../../src/ui/page-paths.ts';

test('every page exists in both languages, and the root offers the choice', () => {
  expect(pagePaths()).toEqual(['/', '/fr/', '/en/']);
});
