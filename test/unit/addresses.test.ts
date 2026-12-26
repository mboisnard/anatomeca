import { expect, test } from 'vitest';
import { allPaths, languageOf, translatePath } from '../../src/ui/addresses.ts';

test('the site opens in English and has its French pages under /fr/', () => {
  expect(allPaths()).toEqual(['/', '/fr/']);
});

test.each([
  ['/', 'en'],
  ['/fr/', 'fr'],
  ['/fr/some-machine/', 'fr'],
  ['/friction-clutch/', 'en'],
])('%s is in %s', (path, language) => {
  expect(languageOf(path)).toBe(language);
});

test.each([
  ['/', '/fr/'],
  ['/some-machine/', '/fr/some-machine/'],
])('%s and %s are the same page', (english, french) => {
  expect(translatePath(english, 'fr')).toBe(french);
  expect(translatePath(french, 'en')).toBe(english);
  expect(translatePath(french, 'fr')).toBe(french);
});
