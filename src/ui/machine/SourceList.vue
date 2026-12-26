<script setup lang="ts">
import { computed } from 'vue';
import { citationsOf } from '../../core/citations.ts';
import type { Machine } from '../../core/machine.ts';
import type { Source } from '../../core/source.ts';
import { sources } from '../../sources.ts';
import { LANGUAGE_NAMES, messages, RELIABILITIES } from '../messages.ts';
import { useLanguage } from '../use-language.ts';

const { machine } = defineProps<{ machine: Machine }>();

const { t } = useLanguage();
const registry: Readonly<Record<string, Source>> = sources;
const cited = computed(() => [...new Set(citationsOf(machine).map(({ source }) => source))]
  .flatMap((id) => {
    const source = registry[id];
    return source ? [{ id, source }] : [];
  }));

function describe({ publisher, year, language, access }: Source): string {
  return [publisher, year, t(LANGUAGE_NAMES[language]), access === 'paid' ? t(messages.paid) : null]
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
      <span>{{ t(RELIABILITIES[source.reliability]) }}</span>
      <span v-if="source.note">{{ t(source.note) }}</span>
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
