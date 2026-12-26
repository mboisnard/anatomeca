import type { Text } from '../core/text.ts';

/** The texts of the interface. Those of a machine live with the machine. */
export const messages = {
  tagline: { fr: 'L’anatomie des machines', en: 'The anatomy of machines' },
  intro: {
    fr: 'De vraies machines à démonter et à faire tourner en 3D. Chaque valeur indique d’où elle vient.',
    en: 'Real machines to take apart and run in 3D. Every value says where it comes from.',
  },
  machines: { fr: 'Machines', en: 'Machines' },
  noMachine: {
    fr: 'La première machine est en cours de montage\u00a0: un quatre cylindres Volkswagen.',
    en: 'The first machine is being assembled: a Volkswagen four-cylinder engine.',
  },
  sourceCode: { fr: 'Code source', en: 'Source code' },
  independent: {
    fr: 'Projet indépendant, sans lien avec les constructeurs cités.',
    en: 'An independent project, not affiliated with the manufacturers it names.',
  },
  switchLanguage: { fr: 'English', en: 'Français' },
} as const satisfies Record<string, Text>;
