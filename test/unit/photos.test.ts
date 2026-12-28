import { globSync, readFileSync, statSync } from 'node:fs';
import { expect, test } from 'vitest';
import { catalogue } from '../../src/machines/catalogue.ts';

const FOLDER = 'public/images/vehicles';
const shown = catalogue.flatMap(({ card }) => (card.photo ? [card.id] : [])).sort();

test('every photo of a vehicle has its credit, and every credit its photo', () => {
  expect(globSync(`${FOLDER}/*`).sort()).toEqual(shown.map((id) => `${FOLDER}/${id}.webp`));
});

test('every photo says which vehicle it shows', () => {
  const named = catalogue.map(({ card }) => card.id)
    .filter((id) => readFileSync(`src/machines/${id}/locales/en/card.json`, 'utf8').includes('"vehicle"'));

  expect(named.sort()).toEqual(shown);
});

test('the photos stay light: the home page fetches all of them', () => {
  const heavy = shown.filter((id) => statSync(`${FOLDER}/${id}.webp`).size > 40_000);

  expect(heavy).toEqual([]);
});
