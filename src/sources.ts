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
  'vw-newsroom-golf-1-gti-vehicle': {
    title: 'Vehicle data Golf 1 GTI',
    publisher: 'Volkswagen Newsroom',
    year: null,
    language: 'en',
    url: 'https://www.volkswagen-newsroom.com/en/vehicle-data-golf-1-gti-profile-19499',
    access: 'free',
    reliability: 'A',
  },
  'us-army-tm-9-8000': {
    title: 'TM 9-8000, Principles of Automotive Vehicles',
    publisher: 'US Department of the Army',
    year: 1985,
    language: 'en',
    url: 'https://archive.org/details/tm-9-8000-principles-of-automotive-vehicles-1985',
    access: 'free',
    reliability: 'A',
  },
  'kolbenschmidt-pistons': {
    title: 'Dommages sur les pistons',
    publisher: 'Kolbenschmidt / Motorservice',
    year: 2015,
    language: 'fr',
    url: 'https://www.ms-motorservice.com/MediaAssets/dommages-sur-les-pistons-identification-et-elimination_51719.pdf',
    access: 'free',
    reliability: 'A',
  },
  'motorservice-rings': {
    title: 'Segments de piston pour moteurs à combustion',
    publisher: 'Motorservice',
    year: 2018,
    language: 'fr',
    url: 'https://www.ms-motorservice.com/MediaAssets/segments-de-piston-pour-les-moteurs-a-combustion-interne_53087.pdf',
    access: 'free',
    reliability: 'A',
  },
  'motorservice-crankshaft': {
    title: 'Dommages du vilebrequin (Service Information 1171)',
    publisher: 'Motorservice',
    year: 2012,
    language: 'fr',
    url: 'https://www.ms-motorservice.com/MediaAssets/dommages-du-vilebrequinleurs-causes-et-comment-les-prevenir_56710.pdf',
    access: 'free',
    reliability: 'A',
  },
  'motorservice-coolant-pumps': {
    title: 'Pompes à eau à entraînement mécanique',
    publisher: 'Motorservice',
    year: 2015,
    language: 'fr',
    url: 'https://www.ms-motorservice.com/MediaAssets/pompes-a-eau-a-entrainement-mecanique_56596.pdf',
    access: 'free',
    reliability: 'A',
  },
  'mahle-damage': {
    title: 'Pièces moteur : dommages, causes, solutions et prévention',
    publisher: 'MAHLE Aftermarket',
    year: 2025,
    language: 'fr',
    url: 'https://www.mahle-aftermarket.com/media/homepage/facelift/media-center/workshop/damage-brochure/fr_mah-schadensbroschuere-motorenteile-240523_web_doppelseiten.pdf',
    access: 'free',
    reliability: 'A',
  },
  'ntn-snr-timing': {
    title: 'Distribution moteur',
    publisher: 'NTN-SNR',
    year: 2016,
    language: 'fr',
    url: 'https://ntn-snr.com/sites/default/files/2017-03/Engine%20Timing_FR.pdf',
    access: 'free',
    reliability: 'A',
  },
  'ngk-plugs': {
    title: 'Bougies Iridium IX',
    publisher: 'NGK Spark Plugs France',
    year: null,
    language: 'fr',
    url: 'https://www.ngkntk.com/fileadmin/france/qr_code_do_not_rename/documentation-ix.pdf',
    access: 'free',
    reliability: 'A',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof sources;

/** A citation of a document that exists: a wrong id does not compile. */
export function cite(source: SourceId, page: string): Citation {
  return { source, page };
}
