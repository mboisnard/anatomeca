import type { Citation, Source } from './core/source.ts';

/** Every document the site cites. An id is never reused. */
export const sources = {
  'fia-a-5096': {
    title: 'Homologation form A-5096, Volkswagen Golf GTI, Group A',
    publisher: 'FISA / FIA, declared by Volkswagenwerk AG',
    year: 1983,
    language: 'en',
    url: 'https://historicdb.fia.com/sites/default/files/car_attachment/1601069401/homologation_form_number_5096_group_a.pdf',
    access: 'free',
    reliability: 'A',
  },
  'fia-n-5096': {
    title: 'Homologation form N-5096, Volkswagen Golf GTI, Group N',
    publisher: 'FISA / FIA, declared by Volkswagenwerk AG',
    year: 1984,
    language: 'en',
    url: 'https://historicdb.fia.com/sites/default/files/car_attachment/1601069401/homologation_form_number_5096_group_n.pdf',
    access: 'free',
    reliability: 'A',
  },
  'vw-golf-manual': {
    title: 'Workshop Manual Golf, Golf Cabriolet, Scirocco Mk1: 4-cylinder injection engine (2-valve)',
    publisher: 'Volkswagen AG',
    year: null,
    language: 'en',
    url: null,
    access: 'paid',
    reliability: 'A',
    note: {
      fr: 'Lu dans une reproduction non officielle, donc sans lien. À confirmer sur un exemplaire d’origine.',
      en: 'Read in an unofficial reproduction, hence without a link. To be confirmed on an original copy.',
    },
  },
  'vw-newsroom-golf-1-gti': {
    title: 'Engine versions Golf 1 GTI',
    publisher: 'Volkswagen Newsroom',
    year: null,
    language: 'en',
    url: 'https://www.volkswagen-newsroom.com/en/engine-versions-golf-1-gti-profile-19500',
    access: 'free',
    reliability: 'A',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;

/** A citation of a document that exists: a wrong id does not compile. */
export function cite(source: SourceId, page: string): Citation {
  return { source, page };
}
