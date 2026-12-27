import { expect, test } from 'vitest';
import { sitemap } from '../../src/ui/routing/sitemap.ts';

test('the sitemap lists each page with its translations', () => {
  const site = 'https://mboisnard.github.io/anatomeca';

  const page = sitemap().split('\n').find((line) => line.includes(`<loc>${site}/fr/</loc>`));

  expect(page).toContain(`<xhtml:link rel="alternate" hreflang="en" href="${site}/"/>`);
  expect(page).toContain(`<xhtml:link rel="alternate" hreflang="fr" href="${site}/fr/"/>`);
});
