<script setup lang="ts">
import { computed } from 'vue';
import type { Fact } from '../../core/fact.ts';
import { BASES, UNITS } from '../messages.ts';
import { useLanguage } from '../use-language.ts';
import SourceReference from './SourceReference.vue';

const { fact } = defineProps<{ fact: Fact }>();

const { language, t } = useLanguage();
const format = computed(() => new Intl.NumberFormat(language.value, { maximumFractionDigits: 3 }));
const value = computed(() => `${format.value.format(fact.value)}\u00a0${t(UNITS[fact.unit])}`);
</script>

<template>
  <div class="fact-row">
    <dt>{{ t(fact.label) }}</dt>
    <dd class="value">
      {{ value }}
      <span v-if="fact.basis === 'estimated'">± {{ format.format(fact.tolerance) }}</span>
    </dd>
    <dd class="proof">
      <details>
        <summary :class="fact.basis">{{ t(BASES[fact.basis]) }}</summary>
        <p v-if="fact.basis === 'estimated'">{{ t(fact.reason) }}</p>
        <template v-else>
          <p v-if="fact.basis === 'derived'">{{ t(fact.method) }}</p>
          <p v-for="(citation, i) in fact.citations" :key="i"><SourceReference :citation="citation" /></p>
        </template>
      </details>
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

.proof {
  grid-column: 1 / -1;
  color: var(--ink-soft);
}

summary {
  width: fit-content;
  cursor: pointer;
}

.estimated {
  text-decoration: underline dashed;
  text-underline-offset: 0.25em;
}

p {
  margin-block: var(--space-2xs);
}
</style>
