import { expect, test } from 'vitest';
import { sitemap } from '../../src/ui/sitemap.ts';

test('the sitemap lists each page with its translations', () => {
  const site = 'https://mboisnard.github.io/anatomeca';

  expect(sitemap()).toContain(`<url><loc>${site}/</loc>`);
  expect(sitemap()).toContain(`<url><loc>${site}/fr/</loc>`
    + `<xhtml:link rel="alternate" hreflang="en" href="${site}/"/>`
    + `<xhtml:link rel="alternate" hreflang="fr" href="${site}/fr/"/></url>`);
});
