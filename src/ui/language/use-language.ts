import { computed, type ComputedRef } from 'vue';
import { useRoute } from 'vue-router';
import type { Language } from '../../core/text.ts';
import { languageOf } from '../routing/addresses.ts';
import { siteTexts } from './texts.ts';

interface PageLanguage {
  language: ComputedRef<Language>;
  /** The texts of the interface, in the language of the page. */
  texts: ComputedRef<ReturnType<typeof siteTexts>>;
}

/** The language of the page, which its address holds. */
export function useLanguage(): PageLanguage {
  const route = useRoute();
  const language = computed(() => languageOf(route.path));

  return { language, texts: computed(() => siteTexts(language.value)) };
}
