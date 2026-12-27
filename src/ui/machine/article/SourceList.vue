<script setup lang="ts">
import { computed } from 'vue';
import { citationsOf } from '../../../core/citations.ts';
import type { Machine } from '../../../core/machine.ts';
import type { Source } from '../../../core/source.ts';
import { sources } from '../../../sources.ts';
import { useLanguage } from '../../language/use-language.ts';

const { machine } = defineProps<{ machine: Machine }>();

const { texts } = useLanguage();
const registry: Readonly<Record<string, Source>> = sources;
const cited = computed(() => [...new Set(citationsOf(machine).map(({ source }) => source))]
  .flatMap((id) => {
    const source = registry[id];
    return source ? [{ id, source }] : [];
  }));

function describe({ publisher, year, language, access }: Source): string {
  return [publisher, year, texts.value.documentLanguages[language], access === 'paid' ? texts.value.paid : null]
    .filter((detail) => detail !== null)
    .join(', ');
}
</script>

<template>
  <ul class="source-list">
    <li v-for="{ id, source } in cited" :id="id" :key="id">
      <a v-if="source.url" :href="source.url" :hreflang="source.language">{{ source.title }}</a>
      <strong v-else>{{ source.title }}</strong>
      <span>{{ describe(source) }}</span>
      <span>{{ texts.reliabilities[source.reliability] }}</span>
      <span v-if="texts.sourceNotes[id]">{{ texts.sourceNotes[id] }}</span>
    </li>
  </ul>
</template>

<style scoped>
.source-list {
  display: grid;
  gap: var(--space-s);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: var(--text-small);
}

li {
  display: grid;
  scroll-margin-block: var(--stage-height, 0) var(--space-m);
}

span {
  color: var(--ink-soft);
}
</style>
