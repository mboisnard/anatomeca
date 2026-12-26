import { computed, type ComputedRef } from 'vue';
import { useRoute } from 'vue-router';
import { LANGUAGES, type Language, type Text } from '../core/text.ts';

interface PageLanguage {
  language: ComputedRef<Language>;
  otherLanguage: ComputedRef<Language>;
  /** The text in the language of the page. */
  t: (text: Text) => string;
}

/** The language of the page, which its address holds. */
export function useLanguage(): PageLanguage {
  const route = useRoute();
  const language = computed(() => LANGUAGES.find((known) => known === route.params.language) ?? 'en');
  const otherLanguage = computed(() => (language.value === 'fr' ? 'en' : 'fr'));

  return { language, otherLanguage, t: (text) => text[language.value] };
}
