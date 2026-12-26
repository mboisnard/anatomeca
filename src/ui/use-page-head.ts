import { useHead } from '@unhead/vue';
import { useRoute } from 'vue-router';
import { LANGUAGES } from '../core/text.ts';
import { SITE_NAME, SITE_ORIGIN } from './site.ts';
import { useLanguage } from './use-language.ts';

interface PageHead {
  title: () => string;
  description: () => string;
}

/** The title and description of a page, and the address of the same page in the other language. */
export function usePageHead({ title, description }: PageHead): void {
  const route = useRoute();
  const { language } = useLanguage();

  function addressIn(target: string): string {
    const path = route.path.replace(`/${language.value}/`, `/${target}/`);
    return `${SITE_ORIGIN}${import.meta.env.BASE_URL}${path.slice(1)}`;
  }

  useHead({
    htmlAttrs: { lang: () => language.value },
    title: () => `${title()} | ${SITE_NAME}`,
    meta: [{ name: 'description', content: description }],
    link: () => [
      { rel: 'canonical', href: addressIn(language.value) },
      ...LANGUAGES.map((hreflang) => ({ rel: 'alternate' as const, hreflang, href: addressIn(hreflang) })),
    ],
  });
}
