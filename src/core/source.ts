import type { Text } from './text.ts';

/**
 * A: manufacturer, standard, government or military manual, patent, peer-reviewed paper.
 * B: recognised technical publisher, university, museum.
 * C: specialist site or enthusiasts, never the only proof of a value.
 */
type Reliability = 'A' | 'B' | 'C';

export interface Source {
  title: string;
  publisher: string;
  year: number | null;
  language: 'fr' | 'en' | 'de';
  /** Null for a document that is cited but has no address its publisher allows. */
  url: string | null;
  access: 'free' | 'paid';
  reliability: Reliability;
  /** What the reader must know before trusting it. */
  note?: Text;
}

/** The page belongs to the citation, since one document is cited at many pages. */
export interface Citation {
  source: string;
  page: string;
}

export type Citations = readonly [Citation, ...Citation[]];
