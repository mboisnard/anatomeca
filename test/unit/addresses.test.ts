import { expect, test } from 'vitest';
import { catalogue } from '../../src/machines/catalogue.ts';
import { allPaths, languageOf, translatePath } from '../../src/ui/routing/addresses.ts';

test('every machine has its page in English at the root, and in French under /fr/', () => {
  const machinePages = catalogue.flatMap(({ card }) => [`/${card.id}/`, `/fr/${card.id}/`]);

  expect(allPaths()).toEqual(expect.arrayContaining(['/', '/fr/', ...machinePages]));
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
