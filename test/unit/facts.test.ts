import { expect, test } from 'vitest';
import type { Fact, FactTable } from '../../src/core/fact.ts';
import type { Source } from '../../src/core/source.ts';
import * as golf from '../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import { sources } from '../../src/sources.ts';

const registry: Readonly<Record<string, Source>> = sources;
const facts = Object.entries<Fact>(golf.facts);
const tables: FactTable[] = [golf.inletLift, golf.exhaustLift, golf.firing];

function citedBy(fact: Fact): string[] {
  return fact.basis === 'estimated' ? [] : fact.citations.map(({ source }) => source);
}

test('no published value rests on enthusiast sites alone', () => {
  const weak = facts.filter(([, fact]) => fact.basis === 'published'
    && citedBy(fact).every((source) => registry[source]?.reliability === 'C'));

  expect(weak.map(([id]) => id)).toEqual([]);
});

test('every source is cited, and every citation leads to a source', () => {
  const cited = new Set([
    ...facts.flatMap(([, fact]) => citedBy(fact)),
    ...tables.flatMap(({ citations }) => citations.map(({ source }) => source)),
  ]);

  expect([...cited].sort()).toEqual(Object.keys(sources).sort());
});

test('a document without a link says why', () => {
  const silent = Object.entries(registry).filter(([, { url, note }]) => url === null && !note);

  expect(silent.map(([id]) => id)).toEqual([]);
});

test('the bore and the stroke give the declared displacement', () => {
  expect(golf.facts.computedDisplacement.value).toBe(golf.facts.displacement.value);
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
