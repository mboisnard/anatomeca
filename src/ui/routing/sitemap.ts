import { LANGUAGES } from '../../core/text.ts';
import { allPaths, languageOf } from './addresses.ts';
import { pageUrl } from './site.ts';

/** The list of pages for search engines, each with its translations. */
export function sitemap(): string {
  const urls = allPaths().map((path) => {
    const translations = LANGUAGES.map(
      (language) => `<xhtml:link rel="alternate" hreflang="${language}" href="${pageUrl(path, language)}"/>`,
    );
    return `<url><loc>${pageUrl(path, languageOf(path))}</loc>${translations.join('')}</url>`;
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls,
    '</urlset>',
    '',
  ].join('\n');
}
