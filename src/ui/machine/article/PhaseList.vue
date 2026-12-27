<script setup lang="ts">
import type { Phases } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import FoldedSection from '../FoldedSection.vue';
import ToneMark from './ToneMark.vue';

const { phases, texts } = defineProps<{ phases: Phases; texts: NonNullable<MachineTexts['phases']> }>();
</script>

<template>
  <FoldedSection :title="texts.label">
    <dl>
      <template v-for="(kind, id) in phases.kinds" :key="id">
        <dt><ToneMark :tone="kind.tone" /> {{ texts.kinds[id]?.name }}</dt>
        <dd>{{ texts.kinds[id]?.text }}</dd>
      </template>
    </dl>
    <p>{{ texts.note }}</p>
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

p {
  margin: 0;
}
</style>
