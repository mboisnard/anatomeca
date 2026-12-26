import { computed, type ComputedRef } from 'vue';
import { useRoute } from 'vue-router';
import type { Language, Text } from '../core/text.ts';
import { languageOf } from './addresses.ts';

interface PageLanguage {
  language: ComputedRef<Language>;
  /** The text in the language of the page. */
  t: (text: Text) => string;
}

/** The language of the page, which its address holds. */
export function useLanguage(): PageLanguage {
  const route = useRoute();
  const language = computed(() => languageOf(route.path));

  return { language, t: (text) => text[language.value] };
}
