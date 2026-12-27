import type { Machine } from './machine.ts';
import type { Citation } from './source.ts';

/** A citation, and what it proves in the words of the page. */
export interface Claim {
  citation: Citation;
  about?: string | undefined;
}

export interface CitedDocument {
  source: string;
  pages: { page: string; about: string[] }[];
}

/** Each document once, in the order of its first citation, with its pages and what each one proves. */
export function byDocument(claims: readonly Claim[]): CitedDocument[] {
  const documents = new Map<string, Map<string, Set<string>>>();
  for (const { citation: { source, page }, about } of claims) {
    const pages = documents.get(source) ?? new Map<string, Set<string>>();
    const proved = pages.get(page) ?? new Set();
    if (about) proved.add(about);
    documents.set(source, pages.set(page, proved));
  }
  return [...documents].map(([source, pages]) => (
    { source, pages: [...pages].map(([page, about]) => ({ page, about: [...about] })) }));
}

/** Every citation of a machine, in the order a reader meets them. */
export function citationsOf({ phases, story, parts, facts, tables, ...machine }: Machine): Citation[] {
  return [
    ...machine.summaryCitations,
    ...machine.principleCitations,
    ...phases?.citations ?? [],
    ...story.flatMap(({ citations }) => [...citations]),
    ...Object.values(parts).flatMap(({ roleCitations, failureCitations, furtherReading }) => (
      [...roleCitations, ...failureCitations ?? [], furtherReading])),
    ...Object.values(facts).flatMap((fact) => (fact.basis === 'estimated' ? [] : [...fact.citations])),
    ...tables.flatMap(({ citations }) => [...citations]),
  ];
}
