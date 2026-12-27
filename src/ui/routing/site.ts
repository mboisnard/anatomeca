import type { Language } from '../../core/text.ts';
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

interface ErrorReport {
  /** The full address of what is wrong. */
  address: string;
  subject: string;
}

/** The form of .github/ISSUE_TEMPLATE/error-report.yml, with its field `page` already filled. */
export function errorReportUrl({ address, subject }: ErrorReport): string {
  const fields = new URLSearchParams({ template: 'error-report.yml', title: `Error: ${subject}`, page: address });
  return `${REPOSITORY_URL}/issues/new?${fields.toString()}`;
}
