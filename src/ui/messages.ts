import type { Fact, Unit } from '../core/fact.ts';
import type { Source } from '../core/source.ts';
import type { Text } from '../core/text.ts';

/** The texts of the interface. Those of a machine live with the machine. */
export const messages = {
  tagline: { fr: 'L’anatomie des machines', en: 'The anatomy of machines' },
  intro: {
    fr: 'De vraies machines à démonter et à faire tourner en 3D. Chaque valeur indique d’où elle vient.',
    en: 'Real machines to take apart and run in 3D. Every value says where it comes from.',
  },
  openMachine: { fr: 'Ouvrir en 3D', en: 'Open in 3D' },
  sourceCode: { fr: 'Code source', en: 'Source code' },
  independent: {
    fr: 'Projet indépendant, sans lien avec les constructeurs cités.',
    en: 'An independent project, not affiliated with the manufacturers it names.',
  },
  language: { fr: 'Langue', en: 'Language' },
  view: {
    fr: 'Vue 3D. Flèches pour tourner, plus et moins pour zoomer.',
    en: '3D view. Arrows to turn, plus and minus to zoom.',
  },
  loading: { fr: 'Chargement de la vue 3D…', en: 'Loading the 3D view…' },
  noView: {
    fr: 'La vue 3D ne peut pas s’afficher ici. Toutes les pièces restent expliquées sur cette page.',
    en: 'The 3D view cannot be shown here. Every part is still explained on this page.',
  },
  now: { fr: 'En ce moment', en: 'Right now' },
  run: { fr: 'Faire tourner', en: 'Run' },
  stop: { fr: 'Arrêter', en: 'Stop' },
  explosion: { fr: 'Éclater', en: 'Pull apart' },
  seeThrough: { fr: 'Voir à travers', en: 'See through' },
  howItWorks: { fr: 'Comment ça marche', en: 'How it works' },
  parts: { fr: 'Les pièces', en: 'The parts' },
  partsHint: {
    fr: 'Touchez une pièce de la vue 3D, ou choisissez-la ici.',
    en: 'Touch a part in the 3D view, or choose it here.',
  },
  failure: { fr: 'Quand elle lâche', en: 'When it fails' },
  reportError: { fr: 'Signaler une erreur sur cette pièce', en: 'Report an error on this part' },
  goFurther: { fr: 'Pour aller plus loin', en: 'To go further' },
  simplification: { fr: 'Ce que le dessin simplifie', en: 'What the drawing simplifies' },
  limits: { fr: 'Ce que le modèle ne montre pas', en: 'What the model does not show' },
  sources: { fr: 'Les documents', en: 'The documents' },
  sourcesHint: {
    fr: 'Tous les documents cités sur cette page.',
    en: 'Every document this page cites.',
  },
  source: { fr: 'Source', en: 'Source' },
  paid: { fr: 'payant', en: 'paid' },
} as const satisfies Record<string, Text>;

export const BASES: Readonly<Record<Fact['basis'], Text>> = {
  published: { fr: 'Publié', en: 'Published' },
  derived: { fr: 'Calculé', en: 'Computed' },
  estimated: { fr: 'Estimé', en: 'Estimated' },
};

export const UNITS: Readonly<Record<Unit, Text>> = {
  'mm': { fr: 'mm', en: 'mm' },
  'g': { fr: 'g', en: 'g' },
  'cm³': { fr: 'cm³', en: 'cm³' },
  '°': { fr: '°', en: '°' },
  'kW': { fr: 'kW', en: 'kW' },
  'Nm': { fr: 'Nm', en: 'Nm' },
  'rpm': { fr: 'tr/min', en: 'rpm' },
  'teeth': { fr: 'dents', en: 'teeth' },
  'ratio': { fr: 'pour 1', en: 'to 1' },
};

export const RELIABILITIES: Readonly<Record<Source['reliability'], Text>> = {
  A: { fr: 'Constructeur, norme ou manuel officiel', en: 'Manufacturer, standard or official manual' },
  B: { fr: 'Éditeur technique, université ou musée', en: 'Technical publisher, university or museum' },
  C: { fr: 'Site de passionnés', en: 'Enthusiast site' },
};

export const LANGUAGE_NAMES: Readonly<Record<Source['language'], Text>> = {
  fr: { fr: 'en français', en: 'in French' },
  en: { fr: 'en anglais', en: 'in English' },
  de: { fr: 'en allemand', en: 'in German' },
};
