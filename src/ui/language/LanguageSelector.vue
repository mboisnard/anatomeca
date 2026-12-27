<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';
import { LANGUAGE_NAMES, LANGUAGES } from '../../core/text.ts';
import { translatePath } from '../routing/addresses.ts';
import { useLanguage } from './use-language.ts';

const route = useRoute();
const { language, texts } = useLanguage();
</script>

<template>
  <nav class="language-selector" :aria-label="texts.language">
    <RouterLink
      v-for="target in LANGUAGES"
      :key="target"
      :to="{ path: translatePath(route.path, target), hash: route.hash }"
      :lang="target"
      :hreflang="target"
      :aria-current="target === language ? 'true' : undefined"
    >
      {{ LANGUAGE_NAMES[target] }}
    </RouterLink>
  </nav>
</template>

<style scoped>
.language-selector {
  display: flex;
  gap: var(--space-2xs);
  font-size: var(--text-small);
}

a {
  padding: var(--space-2xs) var(--space-xs);
  border-radius: var(--radius);
  color: var(--ink-soft);
  text-decoration: none;
}

a:hover {
  color: var(--accent);
}

a[aria-current] {
  background: var(--surface);
  color: var(--ink);
  font-weight: 600;
}
</style>
