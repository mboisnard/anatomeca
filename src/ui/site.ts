import type { Language } from '../core/text.ts';
import { translatePath } from './addresses.ts';

export const SITE_NAME = 'Anatomeca';
export const REPOSITORY_URL = 'https://github.com/mboisnard/anatomeca';

const SITE_URL = 'https://mboisnard.github.io/anatomeca';

/** The full address of a file of the site, for what is read outside of it. */
export function absoluteUrl(path: string): string {
  return SITE_URL + path;
}

/** The full address of a page in a language. */
export function pageUrl(path: string, language: Language): string {
  return absoluteUrl(translatePath(path, language));
}
