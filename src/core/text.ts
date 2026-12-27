/** Every language of the site, by its own name. The first one is the language the site opens in. */
export const LANGUAGE_NAMES = { en: 'English', fr: 'Français' } as const;

export type Language = keyof typeof LANGUAGE_NAMES;
export const LANGUAGES = Object.keys(LANGUAGE_NAMES) as [Language, ...Language[]];

/** What the home page says of a machine, in one language: `locales/<language>/card.json`. */
export interface CardTexts {
  name: string;
  summary: string;
}

type Texts = Readonly<Record<string, string>>;

/** What the page of a machine says, in one language: `locales/<language>/machine.json`. */
export interface MachineTexts {
  principle: string;
  /** What the model does not show, or shows without proof. */
  limits: readonly string[];
  /** What the main slider changes. */
  drive: string;
  groups: Texts;
  phases?: {
    label: string;
    /** How the view simplifies them. */
    note: string;
    kinds: Readonly<Record<string, { name: string; text: string }>>;
  };
  /** The steps of the scenario, one idea each. */
  story: Readonly<Record<string, StepTexts>>;
  parts: Readonly<Record<string, PartTexts>>;
  /** The name of each fact. */
  facts: Texts;
  /** How a value was computed, or why it is an estimate. Several facts can share one. */
  proofs: Texts;
}

interface StepTexts {
  title: string;
  /** Asked before the machine moves, when the visitor can guess the answer. */
  question?: string;
  text: string;
}

export interface PartTexts {
  name: string;
  role: string;
  /** What happens when it fails or is missing. */
  failure?: string;
  /** What the drawing of the part leaves out or guesses. */
  simplification: string;
}
