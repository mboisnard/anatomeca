import { expect, test } from 'vitest';
import { machines } from '../../src/machines/catalogue.ts';
import { allPaths, languageOf, translatePath } from '../../src/ui/addresses.ts';

test('every machine has its page in English at the root, and in French under /fr/', () => {
  const machinePages = machines.flatMap(({ id }) => [`/${id}/`, `/fr/${id}/`]);

  expect(allPaths()).toEqual(['/', '/fr/', ...machinePages]);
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
