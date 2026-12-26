import { LANGUAGES } from '../core/text.ts';

/** Every page of the site, each built as its own HTML file. */
export function pagePaths(): string[] {
  return ['/', ...LANGUAGES.map((language) => `/${language}/`)];
}
