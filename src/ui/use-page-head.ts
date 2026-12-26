import { useHead } from '@unhead/vue';
import { useRoute } from 'vue-router';
import { LANGUAGES, type Language } from '../core/text.ts';
import { translatePath } from './addresses.ts';
import { SITE_NAME, SITE_ORIGIN } from './site.ts';
import { useLanguage } from './use-language.ts';

interface PageHead {
  title: () => string;
  description: () => string;
}

/** The title and description of a page, and the address of the same page in each language. */
export function usePageHead({ title, description }: PageHead): void {
  const route = useRoute();
  const { language } = useLanguage();

  function urlIn(target: Language): string {
    return `${SITE_ORIGIN}${import.meta.env.BASE_URL}${translatePath(route.path, target).slice(1)}`;
  }

  useHead({
    htmlAttrs: { lang: () => language.value },
    title: () => `${title()} | ${SITE_NAME}`,
    meta: [{ name: 'description', content: description }],
    link: () => [
      { rel: 'canonical', href: urlIn(language.value) },
      ...LANGUAGES.map((hreflang) => ({ rel: 'alternate' as const, hreflang, href: urlIn(hreflang) })),
    ],
  });
}
