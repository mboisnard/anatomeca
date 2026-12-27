<script setup lang="ts">
import { computed } from 'vue';
import type { Claim } from '../../../core/citations.ts';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import DocumentList from '../DocumentList.vue';
import FoldedSection from '../FoldedSection.vue';

/** All that proves a block of the page: how its values were found, and its documents. */
const { machine, texts, facts, claims } = defineProps<{
  machine: Machine;
  texts: MachineTexts;
  /** The values that the block shows. */
  facts: readonly string[];
  /** What proves its sentences. */
  claims: readonly Claim[];
}>();

const { texts: site } = useLanguage();
const shown = computed(() => facts.flatMap((id) => {
  const fact = machine.facts[id];
  return fact ? [{ id, fact }] : [];
}));
const explained = computed(() => shown.value.flatMap(({ id, fact }) => (
  fact.basis === 'published' ? [] : [{ id, how: fact.basis === 'derived' ? fact.method : fact.reason }])));
const allClaims = computed(() => [
  ...claims,
  ...shown.value.flatMap(({ id, fact }) => (
    fact.basis === 'estimated' ? [] : fact.citations.map((citation) => ({ citation, about: texts.facts[id] })))),
]);
</script>

<template>
  <FoldedSection :title="site.proofs">
    <slot />
    <dl v-if="explained.length">
      <template v-for="{ id, how } in explained" :key="id">
        <dt>{{ texts.facts[id] }}</dt>
        <dd>{{ texts.proofs[how] }}</dd>
      </template>
    </dl>
    <DocumentList :claims="allClaims" />
    <slot name="end" />
  </FoldedSection>
</template>

<style scoped>
dl {
  margin: 0 0 var(--space-s);
}

dt {
  font-weight: 600;
}

dd {
  margin: 0 0 var(--space-xs);
}
</style>
