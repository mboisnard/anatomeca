<script setup lang="ts">
import type { Phases } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import SourceReference from '../SourceReference.vue';
import ToneMark from './ToneMark.vue';

const { phases, texts } = defineProps<{ phases: Phases; texts: NonNullable<MachineTexts['phases']> }>();
</script>

<template>
  <section class="phase-list">
    <h3>{{ texts.label }}</h3>
    <dl>
      <template v-for="(kind, id) in phases.kinds" :key="id">
        <dt><ToneMark :tone="kind.tone" /> {{ texts.kinds[id]?.name }}</dt>
        <dd>{{ texts.kinds[id]?.text }}</dd>
      </template>
    </dl>
    <p>{{ texts.note }}</p>
    <p v-for="(citation, i) in phases.citations" :key="i"><SourceReference :citation="citation" /></p>
  </section>
</template>

<style scoped>
.phase-list {
  font-size: var(--text-small);
}

h3 {
  margin: var(--space-m) 0 var(--space-xs);
  font-size: var(--text-small);
}

dl {
  margin: 0 0 var(--space-s);
}

dt {
  font-weight: 600;
}

dd {
  margin: 0 0 var(--space-xs);
}

p {
  margin-bottom: var(--space-xs);
  color: var(--ink-soft);
}
</style>
