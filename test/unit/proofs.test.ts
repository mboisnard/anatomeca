import { expect, test } from 'vitest';
import { citationsOf } from '../../src/core/citations.ts';
import type { Fact } from '../../src/core/fact.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { sources } from '../../src/sources.ts';

/** A machine that is still being built has facts before it has a page. */
const everyFacts = import.meta.glob<Record<string, Fact>>('../../src/machines/*/facts.ts', { eager: true, import: 'facts' });

test('every source is cited, and every citation leads to a source', async () => {
  const machines = await Promise.all(catalogue.map(({ load }) => load()));
  const cited = new Set([
    ...machines.flatMap((machine) => citationsOf(machine)),
    ...Object.values(everyFacts).flatMap((facts) => Object.values(facts)).flatMap((fact) => (
      fact.basis === 'estimated' ? [] : [...fact.citations])),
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
