import { describe, expect, test } from 'vitest';
import { citationsOf } from '../../src/core/citations.ts';
import type { Fact } from '../../src/core/fact.ts';
import type { Source } from '../../src/core/source.ts';
import { machines } from '../../src/machines/catalogue.ts';
import { facts } from '../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import { sources } from '../../src/sources.ts';

const registry: Readonly<Record<string, Source>> = sources;

test('every source is cited, and every citation leads to a source', () => {
  const cited = new Set(machines.flatMap((machine) => citationsOf(machine).map(({ source }) => source)));

  expect([...cited].sort()).toEqual(Object.keys(sources).sort());
});

test('a document without a link says why', () => {
  const silent = Object.entries(registry).filter(([, { url, note }]) => url === null && !note);

  expect(silent.map(([id]) => id)).toEqual([]);
});

describe.each(machines.map((machine) => [machine.id, machine] as const))('%s', (_, machine) => {
  test('no published value rests on enthusiast sites alone', () => {
    const weak = Object.entries(machine.facts).filter(([, fact]) => fact.basis === 'published'
      && fact.citations.every(({ source }) => registry[source]?.reliability === 'C'));

    expect(weak.map(([id]) => id)).toEqual([]);
  });

  test('every fact and every group that a part names exists', () => {
    for (const { facts: ids, group } of Object.values(machine.parts)) {
      expect(Object.keys(machine.facts)).toEqual(expect.arrayContaining([...ids]));
      expect(machine.groups).toHaveProperty(group);
    }
  });
});

test('the bore and the stroke of the Golf engine give the declared displacement', () => {
  expect(facts.computedDisplacement.value).toBe(facts.displacement.value);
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
