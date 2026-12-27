import { LANGUAGES, type Language } from '../../core/text.ts';
import { catalogue } from '../../machines/catalogue.ts';

const [DEFAULT_LANGUAGE] = LANGUAGES;

/** The pages of the first language live at the root, the others under their language: `/` and `/fr/`. */
function prefixOf(language: Language): string {
  return language === DEFAULT_LANGUAGE ? '' : `/${language}`;
}

export function languageOf(path: string): Language {
  return LANGUAGES.find((language) => prefixOf(language) && path.startsWith(`${prefixOf(language)}/`)) ?? DEFAULT_LANGUAGE;
}

/** The address of the same page in another language. */
export function translatePath(path: string, language: Language): string {
  return prefixOf(language) + path.slice(prefixOf(languageOf(path)).length);
}

export function machinePath(id: string, language: Language): string {
  return translatePath(`/${id}/`, language);
}

/** Every address of the site, each built as its own HTML file. */
export function allPaths(): string[] {
  const pages = ['/', ...catalogue.map(({ card }) => machinePath(card.id, DEFAULT_LANGUAGE))];
  return pages.flatMap((page) => LANGUAGES.map((language) => translatePath(page, language)));
}
