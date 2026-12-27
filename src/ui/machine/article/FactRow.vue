<script setup lang="ts">
import { computed } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import SourceReference from '../SourceReference.vue';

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
      <span v-if="fact.basis === 'estimated'">± {{ format.format(fact.tolerance) }}</span>
    </dd>
    <dd class="proof">
      <details>
        <summary :class="fact.basis">{{ site.bases[fact.basis] }}</summary>
        <p v-if="fact.basis === 'estimated'">{{ texts.proofs[fact.reason] }}</p>
        <template v-else>
          <p v-if="fact.basis === 'derived'">{{ texts.proofs[fact.method] }}</p>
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
