import type { Citations } from './source.ts';
import type { Text } from './text.ts';

export type Unit = 'mm' | 'g' | 'cm³' | '°' | 'kW' | 'Nm' | 'rpm' | 'teeth' | 'ratio';

interface Statement {
  label: Text;
  unit: Unit;
  value: number;
}

/** A document states the value. */
interface PublishedFact extends Statement {
  basis: 'published';
  citations: Citations;
}

/** The value is computed from published ones. */
interface DerivedFact extends Statement {
  basis: 'derived';
  method: Text;
  citations: Citations;
}

/** Our judgement, which the visitor sees as such. */
interface EstimatedFact extends Statement {
  basis: 'estimated';
  tolerance: number;
  reason: Text;
}

export type Fact = PublishedFact | DerivedFact | EstimatedFact;

/** A curve that a document gives point by point. */
export interface FactTable {
  label: Text;
  citations: Citations;
  points: readonly (readonly [x: number, y: number])[];
}

export interface Explanation {
  text: Text;
  citations: Citations;
}
