<script setup lang="ts">
import { computed } from 'vue';
import { byDocument, type Claim } from '../../core/citations.ts';
import type { Source } from '../../core/source.ts';
import { sources } from '../../sources.ts';
import { useLanguage } from '../language/use-language.ts';

const { claims } = defineProps<{ claims: readonly Claim[] }>();

const { texts } = useLanguage();
const registry: Readonly<Record<string, Source>> = sources;
const documents = computed(() => byDocument(claims).flatMap(({ source: id, pages }) => {
  const source = registry[id];
  return source ? [{ id, source, pages }] : [];
}));
</script>

<template>
  <ul class="document-list">
    <li v-for="{ id, source, pages } in documents" :key="id">
      <a v-if="source.url" :href="source.url" :hreflang="source.language">{{ source.title }}</a>
      <strong v-else>{{ source.title }}</strong>
      <span>{{ source.publisher }}</span>
      <span v-for="{ page, about } in pages" :key="page">
        {{ page }}<template v-if="about.length">{{ texts.colon }}{{ about.join(', ') }}</template>
      </span>
      <span v-if="texts.sourceNotes[id]">{{ texts.sourceNotes[id] }}</span>
    </li>
  </ul>
</template>

<style scoped>
.document-list {
  display: grid;
  gap: var(--space-s);
  margin: 0;
  padding: 0;
  list-style: none;
}

li {
  display: grid;
}
</style>
