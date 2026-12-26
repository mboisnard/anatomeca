import { LANGUAGES, type Language } from '../core/text.ts';

/** The pages of the site, without their language. */
const PAGES = ['/'];

/** English pages live at the root, the others under their language: `/` and `/fr/`. */
const PREFIXES: Readonly<Record<Language, string>> = { en: '', fr: '/fr' };

export function languageOf(path: string): Language {
  return LANGUAGES.find((language) => PREFIXES[language] && path.startsWith(`${PREFIXES[language]}/`)) ?? 'en';
}

/** The address of the same page in another language. */
export function translatePath(path: string, language: Language): string {
  return PREFIXES[language] + path.slice(PREFIXES[languageOf(path)].length);
}

/** Every address of the site, each built as its own HTML file. */
export function allPaths(): string[] {
  return PAGES.flatMap((page) => LANGUAGES.map((language) => translatePath(page, language)));
}
