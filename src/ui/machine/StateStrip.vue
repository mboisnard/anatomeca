<script setup lang="ts">
import { computed } from 'vue';
import type { Machine, MachineState, Tone } from '../../core/machine.ts';
import type { Text } from '../../core/text.ts';
import { messages, UNITS } from '../messages.ts';
import { useLanguage } from '../use-language.ts';
import ToneMark from './ToneMark.vue';

const { machine, state } = defineProps<{ machine: Machine; state: MachineState }>();

interface Cell {
  name: Text;
  value: string;
  tone?: Tone | undefined;
  drives?: boolean | undefined;
}

const { language, t } = useLanguage();
const phases = computed((): Cell[] => (machine.phases?.chambers ?? []).map(({ name, phaseAt }) => {
  const phase = machine.phases?.kinds[phaseAt(state)];
  return { name, value: phase ? t(phase.name) : '', tone: phase?.tone, drives: phase?.drives };
}));
const gauges = computed((): Cell[] => (machine.gauges ?? []).map(({ name, unit, valueAt }) => {
  const value = Math.round(valueAt(state)).toLocaleString(language.value);
  return { name, value: `${value}\u00a0${t(UNITS[unit])}` };
}));
const cells = computed(() => [...phases.value, ...gauges.value]);
</script>

<template>
  <ol v-if="cells.length" class="state-strip" :aria-label="t(messages.now)">
    <li v-for="{ name, value, tone, drives } in cells" :key="name.en" :class="{ drives }">
      <span>{{ t(name) }}</span>
      <strong><ToneMark v-if="tone" :tone="tone" /> {{ value }}</strong>
    </li>
  </ol>
</template>

<style scoped>
.state-strip {
  display: grid;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  margin: 0;
  padding: 0;
  border-bottom: 1px solid var(--line);
  font-size: var(--text-small);
  font-variant-numeric: tabular-nums;
  list-style: none;
}

li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 var(--space-xs);
  padding: var(--space-xs) var(--space-m);
  border-left: 1px solid var(--line);
}

li:first-child {
  border-left: 0;
}

.drives {
  background: var(--ink);
  color: var(--paper);
}

@media (width < 60rem) {
  .state-strip:has(li:nth-child(4)) {
    grid-auto-flow: row;
    grid-template-columns: repeat(2, 1fr);
  }

  li {
    padding: var(--space-2xs) var(--space-s);
  }
}
</style>
