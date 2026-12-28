import type { Citations } from './source.ts';

type Unit = 'mm' | 'g' | 'kg' | 'cm³' | '°' | 'kW' | 'N' | 'Nm' | 'bar' | 'V' | 'rpm' | 'teeth' | 'plates' | 'planets'
  | 'springs' | 'blades' | 'needles' | 'slots' | 'poles' | 'magnets' | 'links' | 'lobes' | 'ratio';

interface Statement {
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
  /** Which of the proofs in the texts tells how. */
  method: string;
  citations: Citations;
}

/** Our judgement, which the visitor sees as such. */
interface EstimatedFact extends Statement {
  basis: 'estimated';
  tolerance: number;
  /** Which of the proofs in the texts tells why. */
  reason: string;
}

export type Fact = PublishedFact | DerivedFact | EstimatedFact;

/** A curve that a document gives point by point. */
export interface FactTable {
  citations: Citations;
  points: readonly (readonly [x: number, y: number])[];
}
