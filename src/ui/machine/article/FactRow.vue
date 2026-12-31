<script setup lang="ts">
import { computed } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';

const { machine, texts, id } = defineProps<{ machine: Machine; texts: MachineTexts; id: string }>();

const { language, texts: site } = useLanguage();
const fact = computed(() => machine.facts[id]);
const format = computed(() => new Intl.NumberFormat(language.value, { maximumFractionDigits: 3 }));
</script>

<template>
  <div v-if="fact" class="fact-row">
    <dt>{{ texts.facts[id] }}</dt>
    <dd class="value">
      {{ format.format(fact.value) }}&nbsp;{{ site.units[fact.unit] }}
      <!-- A published value goes without saying, the others do not -->
      <!-- The template drops a line break between two elements: the space is written -->
      <span v-if="fact.basis === 'estimated'">± {{ format.format(fact.tolerance) }}{{ ' ' }}</span>
      <span v-if="fact.basis !== 'published'" :class="fact.basis">{{ site.bases[fact.basis] }}</span>
    </dd>
  </div>
</template>

<style scoped>
.fact-row {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 0 var(--space-s);
  padding-block: var(--space-xs);
  border-top: 1px solid var(--line);
  font-size: var(--text-small);
}

dd {
  margin: 0;
}

.value {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  text-align: right;
}

.value span {
  color: var(--ink-soft);
  font-weight: 400;
}

.estimated {
  text-decoration: underline dashed;
  text-underline-offset: 0.25em;
}
</style>
