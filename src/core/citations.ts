import type { Machine } from './machine.ts';
import type { Citation } from './source.ts';

/** Every citation of a machine, in the order a reader meets them. */
export function citationsOf({ summary, principle, phases, parts, facts, tables }: Machine): Citation[] {
  return [
    ...summary.citations,
    ...principle.citations,
    ...phases?.citations ?? [],
    ...Object.values(parts).flatMap(({ role, failure, furtherReading }) => (
      [...role.citations, ...failure?.citations ?? [], furtherReading])),
    ...Object.values(facts).flatMap((fact) => (fact.basis === 'estimated' ? [] : [...fact.citations])),
    ...tables.flatMap(({ citations }) => [...citations]),
  ];
}
