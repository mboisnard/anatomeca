/** The first one is the language the site opens in. */
export const LANGUAGES = ['en', 'fr'] as const;
export type Language = (typeof LANGUAGES)[number];

/** A text in every language of the site: one that misses a language does not compile. */
export type Text = Readonly<Record<Language, string>>;
