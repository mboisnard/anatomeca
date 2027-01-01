import { existsSync, globSync, readFileSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import type { Machine } from '../../src/core/machine.ts';
import { LANGUAGES } from '../../src/core/text.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { sources } from '../../src/sources.ts';
import texts from '../../src/ui/locales/en.json' with { type: 'json' };
import { linkedWords } from '../../src/ui/machine/story/linked-words.ts';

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

/** What a language never writes. Without its no-break space, a French sign can start the next line alone. */
const MISPRINTS: Readonly<Record<string, RegExp>> = {
  fr: /[^\u00a0\u202f][;?!»]|[^\u00a0\u202f]:(?!\d)|«[^\u00a0\u202f]|'/,
};

test.each(Object.entries(MISPRINTS))('%s follows its own typography', (language, misprint) => {
  const misprinted = Object.entries(filesOf(language)).flatMap(([name, path]) => {
    const texts = read(path);
    return keysOf(texts).filter((key) => misprint.test(textAt(texts, key.split('.')))).map((key) => `${name} ${key}`);
  });

  expect(misprinted).toEqual([]);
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
function neededBy({ groups, parts, facts, phases, selector, story }: Machine): string[] {
  const proofs = Object.values(facts).flatMap((fact) => {
    if (fact.basis === 'published') return [];
    return fact.basis === 'derived' ? fact.method : fact.reason;
  });
  return [
    'principle',
    'drive',
    ...groups.map((group) => `groups.${group}`),
    ...story.flatMap(({ id }) => ['title', 'text'].map((key) => `story.${id}.${key}`)),
    ...new Set(story.flatMap(({ chapter }) => (
      chapter === undefined ? [] : [`chapters.${chapter}.title`, `chapters.${chapter}.note`]))),
    ...Object.entries(parts).flatMap(([id, { failureCitations }]) => (
      ['name', 'role', 'simplification', ...failureCitations ? ['failure'] : []].map((key) => `parts.${id}.${key}`))),
    ...Object.keys(facts).map((id) => `facts.${id}`),
    ...new Set(proofs.map((proof) => `proofs.${proof}`)),
    ...selector ? ['selector.label', ...selector.settings.map((setting) => `selector.settings.${setting}`)] : [],
    ...phases ? ['phases.label', 'phases.note'] : [],
    ...Object.keys(phases?.kinds ?? {}).flatMap((kind) => [`phases.kinds.${kind}.name`, `phases.kinds.${kind}.text`]),
  ];
}

test.each(machines.map((machine) => [machine.id, machine] as const))('%s explains all it shows, and nothing else', (id, machine) => {
  const needed = neededBy(machine);
  const written = keysOf(read(filesOf(REFERENCE)[`${id}/machine`] ?? '')).filter((key) => !key.startsWith('limits.') && (needed.includes(key) || !/^story\..+\.question$/.test(key)));

  expect({ missing: difference(needed, written), unknown: difference(written, needed) })
    .toEqual({ missing: [], unknown: [] });
});

/** One text of a file, by its address. */
function textAt(texts: unknown, keys: readonly string[]): string {
  const [key, ...rest] = keys;
  if (key === undefined) return typeof texts === 'string' ? texts : '';
  return typeof texts === 'object' && texts !== null ? textAt(new Map(Object.entries(texts)).get(key), rest) : '';
}

/** The parts that a step names, in the order of the alphabet: a language is free to turn its sentence around. */
function partsNamedBy({ id, story }: Machine, language: string): Record<string, string[]> {
  const texts = read(filesOf(language)[`${id}/machine`] ?? '');
  return Object.fromEntries(story.map(({ id: step }) => (
    [step, linkedWords(textAt(texts, ['story', step, 'text'])).flatMap(({ part }) => part ?? []).sort()])));
}

test.each(machines.map((machine) => [machine.id, machine] as const))('the steps of %s name parts that exist, the same in every language', (_, machine) => {
  const expected = partsNamedBy(machine, REFERENCE);

  expect(difference(Object.values(expected).flat(), Object.keys(machine.parts))).toEqual([]);
  for (const language of TRANSLATIONS) expect(partsNamedBy(machine, language)).toEqual(expected);
});

test('a document without a link says why', () => {
  const silent = Object.entries(sources).filter(([, { url }]) => url === null).map(([id]) => id);

  const explained = Object.keys(texts.sourceNotes);

  expect(difference(silent, explained)).toEqual([]);
  expect(difference(explained, Object.keys(sources))).toEqual([]);
});
