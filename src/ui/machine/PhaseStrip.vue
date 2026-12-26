<script setup lang="ts">
import { computed } from 'vue';
import type { MachineState, Phases } from '../../core/machine.ts';
import { useLanguage } from '../use-language.ts';

const { phases, state } = defineProps<{ phases: Phases; state: MachineState }>();

const { t } = useLanguage();
const chambers = computed(() => phases.chambers.map(({ name, phaseAt }) => (
  { name, phase: phases.kinds[phaseAt(state)] })));
</script>

<template>
  <ol class="phase-strip" :aria-label="t(phases.label)">
    <li v-for="{ name, phase } in chambers" :key="name.en" :class="{ drives: phase?.drives }">
      <span>{{ t(name) }}</span>
      <strong v-if="phase">{{ t(phase.name) }}</strong>
    </li>
  </ol>
</template>

<style scoped>
.phase-strip {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  margin: 0;
  padding: 0;
  border-bottom: 1px solid var(--line);
  font-size: var(--text-small);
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
  .phase-strip {
    grid-template-columns: repeat(2, 1fr);
  }

  li {
    padding: var(--space-2xs) var(--space-s);
  }
}
</style>
