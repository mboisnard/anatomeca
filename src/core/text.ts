/** Every language of the site. The first one is the language the site opens in. */
export const LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];

/** By their own name. */
export const LANGUAGE_NAMES: Readonly<Record<Language, string>> = { en: 'English', fr: 'Français' };

/** What the home page says of a machine, in one language: `locales/<language>/card.json`. */
export interface CardTexts {
  name: string;
  summary: string;
  /** The vehicle on its photo, for a machine that has one. */
  vehicle?: string;
}

type Texts = Readonly<Record<string, string>>;

/** What the page of a machine says, in one language: `locales/<language>/machine.json`. */
export interface MachineTexts {
  principle: string;
  /** What the model does not show, or shows without proof. */
  limits: readonly string[];
  /** What the main slider changes. */
  drive: string;
  selector?: {
    label: string;
    settings: Texts;
  };
  groups: Texts;
  phases?: {
    label: string;
    /** How the view simplifies them. */
    note: string;
    kinds: Readonly<Record<string, { name: string; text: string }>>;
  };
  /** The parts of the scenario where a visitor can start, besides its first step. */
  chapters?: Readonly<Record<string, ChapterTexts>>;
  /** The steps of the scenario, one idea each. */
  story: Readonly<Record<string, StepTexts>>;
  parts: Readonly<Record<string, PartTexts>>;
  /** The name of each fact. */
  facts: Texts;
  /** How a value was computed, or why it is an estimate. Several facts can share one. */
  proofs: Texts;
}

interface ChapterTexts {
  title: string;
  /** What the documents of its steps really describe, when it is not this very machine. Shown with them. */
  note: string;
}

interface StepTexts {
  title: string;
  /** Asked before the machine moves, when the visitor can guess the answer. */
  question?: string;
  /** `[words](part)` lets the visitor see a part from its name. */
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
