import { expect, test } from 'vitest';
import { citationsOf } from '../../src/core/citations.ts';
import type { Fact, FactTable } from '../../src/core/fact.ts';
import type { Citation } from '../../src/core/source.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { sources } from '../../src/sources.ts';

type Exported = FactTable | Readonly<Record<string, Fact>>;

/** A machine that is still being built has facts and tables before it has a page. */
const unpublished = import.meta.glob<Record<string, Exported>>('../../src/machines/*/facts.ts', { eager: true });

function isTable(exported: Exported): exported is FactTable {
  return Array.isArray(exported.citations);
}

function citationsIn(exported: Exported): Citation[] {
  if (isTable(exported)) return [...exported.citations];
  return Object.values(exported).flatMap((fact) => (fact.basis === 'estimated' ? [] : [...fact.citations]));
}

test('every source is cited, and every citation leads to a source', async () => {
  const machines = await Promise.all(catalogue.map(({ load }) => load()));
  const cited = new Set([
    ...machines.flatMap((machine) => citationsOf(machine)),
    ...Object.values(unpublished).flatMap((module) => Object.values(module)).flatMap(citationsIn),
  ].map(({ source }) => source));

  expect([...cited].sort()).toEqual(Object.keys(sources).sort());
});

test('the compiler refuses a value without its proof', () => {
  const unproven = [
    // @ts-expect-error -- a published value needs a citation
    { value: 81, unit: 'mm', basis: 'published' },
    // @ts-expect-error -- an empty list of citations proves nothing
    { value: 81, unit: 'mm', basis: 'published', citations: [] },
    // @ts-expect-error -- an estimate needs its reason
    { value: 81, unit: 'mm', basis: 'estimated', tolerance: 1 },
  ] satisfies Fact[];

  expect(unproven).toHaveLength(3);
});
