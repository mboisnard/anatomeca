import { existsSync, globSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Machine } from '../../src/core/machine.ts';
import { LANGUAGES } from '../../src/core/text.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { sources } from '../../src/sources.ts';

const [REFERENCE, ...TRANSLATIONS] = LANGUAGES;
const machines = await Promise.all(catalogue.map(({ load }) => load()));

/** Where the texts of a language are, by the name of what they describe. */
function filesOf(language: string): Record<string, string> {
  return {
    interface: `src/ui/locales/${language}.json`,
    ...Object.fromEntries(machines.flatMap(({ id }) => ['card', 'machine'].map((file) => (
      [`${id}/${file}`, `src/machines/${id}/locales/${language}/${file}.json`])))),
  };
}

function read(path: string): unknown {
  return existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {};
}

/** The address of every text in a file, such as `parts.piston.name`. An empty text counts as missing. */
function keysOf(texts: unknown, prefix = ''): string[] {
  if (typeof texts !== 'object' || texts === null) return texts === '' ? [] : [prefix];
  return Object.entries(texts).flatMap(([key, value]) => keysOf(value, prefix ? `${prefix}.${key}` : key));
}

function difference(keys: readonly string[], others: readonly string[]): string[] {
  return keys.filter((key) => !others.includes(key));
}

describe.each(TRANSLATIONS)('%s', (language) => {
  test.each(Object.entries(filesOf(language)))('says as much as the first language: %s', (name, path) => {
    const expected = keysOf(read(filesOf(REFERENCE)[name] ?? ''));
    const actual = keysOf(read(path));

    expect({ missing: difference(expected, actual), unknown: difference(actual, expected) })
      .toEqual({ missing: [], unknown: [] });
  });
});

test.each(LANGUAGES)('%s has its picture for shared links', (language) => {
  expect(existsSync(`public/preview-${language}.png`)).toBe(true);
});

test('every translated file belongs to a language of the site', () => {
  const languages = globSync(['src/ui/locales/*.json', 'src/machines/*/locales/*'])
    .map((path) => /([^/]+?)(\.json)?$/.exec(path)?.[1]);

  expect([...new Set(languages)].sort()).toEqual([...LANGUAGES].sort());
});

/** Everything a machine needs to say, read from its definition. */
function neededBy({ groups, parts, facts, phases, story }: Machine): string[] {
  const proofs = Object.values(facts).flatMap((fact) => {
    if (fact.basis === 'published') return [];
    return fact.basis === 'derived' ? fact.method : fact.reason;
  });
  return [
    'principle',
    'drive',
    ...groups.map((group) => `groups.${group}`),
    ...story.flatMap(({ id }) => [`story.${id}.title`, `story.${id}.text`]),
    ...Object.entries(parts).flatMap(([id, { failureCitations }]) => (
      ['name', 'role', 'simplification', ...failureCitations ? ['failure'] : []].map((key) => `parts.${id}.${key}`))),
    ...Object.keys(facts).map((id) => `facts.${id}`),
    ...new Set(proofs.map((proof) => `proofs.${proof}`)),
    ...phases ? ['phases.label', 'phases.note'] : [],
    ...Object.keys(phases?.kinds ?? {}).flatMap((kind) => [`phases.kinds.${kind}.name`, `phases.kinds.${kind}.text`]),
  ];
}

test.each(machines.map((machine) => [machine.id, machine] as const))('%s explains all it shows, and nothing else', (id, machine) => {
  const written = keysOf(read(filesOf(REFERENCE)[`${id}/machine`] ?? '')).filter((key) => !/^limits\.|^story\..+\.question$/.test(key));
  const needed = neededBy(machine);

  expect({ missing: difference(needed, written), unknown: difference(written, needed) })
    .toEqual({ missing: [], unknown: [] });
});

test('a document without a link says why', () => {
  const { sourceNotes } = read(filesOf(REFERENCE).interface ?? '') as { sourceNotes: Record<string, string> };
  const silent = Object.entries(sources).filter(([, { url }]) => url === null).map(([id]) => id);

  expect(difference(silent, Object.keys(sourceNotes))).toEqual([]);
  expect(difference(Object.keys(sourceNotes), Object.keys(sources))).toEqual([]);
});
