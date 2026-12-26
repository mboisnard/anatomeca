import { LANGUAGES, type Language } from '../core/text.ts';
import { catalogue } from '../machines/catalogue.ts';

/** English pages live at the root, the others under their language: `/` and `/fr/`. */
const PREFIXES: Readonly<Record<Language, string>> = { en: '', fr: '/fr' };

export function languageOf(path: string): Language {
  return LANGUAGES.find((language) => PREFIXES[language] && path.startsWith(`${PREFIXES[language]}/`)) ?? 'en';
}

/** The address of the same page in another language. */
export function translatePath(path: string, language: Language): string {
  return PREFIXES[language] + path.slice(PREFIXES[languageOf(path)].length);
}

export function machinePath(id: string, language: Language): string {
  return translatePath(`/${id}/`, language);
}

/** Every address of the site, each built as its own HTML file. */
export function allPaths(): string[] {
  const pages = ['/', ...catalogue.map(({ card }) => machinePath(card.id, 'en'))];
  return pages.flatMap((page) => LANGUAGES.map((language) => translatePath(page, language)));
}
