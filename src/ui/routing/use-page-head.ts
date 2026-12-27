import { useHead } from '@unhead/vue';
import { useRoute } from 'vue-router';
import { LANGUAGES } from '../../core/text.ts';
import { useLanguage } from '../language/use-language.ts';
import { absoluteUrl, pageUrl, SITE_NAME } from './site.ts';

interface PageHead {
  title: () => string;
  description: () => string;
}

/** What browsers, search engines and shared links show of a page. */
export function usePageHead({ title, description }: PageHead): void {
  const route = useRoute();
  const { language } = useLanguage();

  useHead({
    htmlAttrs: { lang: () => language.value },
    title: () => `${title()} | ${SITE_NAME}`,
    meta: () => [
      { name: 'description', content: description() },
      { property: 'og:site_name', content: SITE_NAME },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: pageUrl(route.path, language.value) },
      { property: 'og:title', content: title() },
      { property: 'og:description', content: description() },
      { property: 'og:image', content: absoluteUrl(`/preview-${language.value}.png`) },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
    link: () => [
      { rel: 'canonical', href: pageUrl(route.path, language.value) },
      ...LANGUAGES.map((hreflang) => ({ rel: 'alternate' as const, hreflang, href: pageUrl(route.path, hreflang) })),
    ],
  });
}
