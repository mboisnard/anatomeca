import { expect, test } from 'vitest';
import { citationsOf } from '../../src/core/citations.ts';
import type { Fact } from '../../src/core/fact.ts';
import type { Source } from '../../src/core/source.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { sources } from '../../src/sources.ts';

const registry: Readonly<Record<string, Source>> = sources;

test('every source is cited, and every citation leads to a source', async () => {
  const machines = await Promise.all(catalogue.map(({ load }) => load()));
  const cited = new Set(machines.flatMap((machine) => citationsOf(machine).map(({ source }) => source)));

  expect([...cited].sort()).toEqual(Object.keys(sources).sort());
});

test('a document without a link says why', () => {
  const silent = Object.entries(registry).filter(([, { url, note }]) => url === null && !note);

  expect(silent.map(([id]) => id)).toEqual([]);
});

test('the compiler refuses a value without its proof', () => {
  const label = { fr: 'Alésage', en: 'Bore' };

  const unproven = [
    // @ts-expect-error -- a published value needs a citation
    { label, value: 81, unit: 'mm', basis: 'published' },
    // @ts-expect-error -- an empty list of citations proves nothing
    { label, value: 81, unit: 'mm', basis: 'published', citations: [] },
    // @ts-expect-error -- an estimate needs its reason
    { label, value: 81, unit: 'mm', basis: 'estimated', tolerance: 1 },
  ] satisfies Fact[];

  expect(unproven).toHaveLength(3);
});
