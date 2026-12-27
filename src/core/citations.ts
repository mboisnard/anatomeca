import type { Machine } from './machine.ts';
import type { Citation } from './source.ts';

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
