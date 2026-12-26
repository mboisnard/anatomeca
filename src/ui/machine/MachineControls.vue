<script setup lang="ts">
import { computed, useId } from 'vue';
import type { Machine } from '../../core/machine.ts';
import { messages } from '../messages.ts';
import { useLanguage } from '../use-language.ts';

const { machine } = defineProps<{ machine: Machine }>();
const running = defineModel<boolean>('running', { required: true });
const driveAngle = defineModel<number>('driveAngle', { required: true });
const explosion = defineModel<number>('explosion', { required: true });
const seeThrough = defineModel<boolean>('seeThrough', { required: true });

const { t } = useLanguage();
const id = useId();
const lastDegree = computed(() => Math.round((machine.drive.cycle * 180) / Math.PI));
const hasCasing = computed(() => Object.values(machine.parts).some(({ casing }) => casing));
const degrees = computed({
  get: () => Math.round((driveAngle.value * 180) / Math.PI),
  set: (value) => {
    running.value = false;
    driveAngle.value = (value * Math.PI) / 180;
  },
});
</script>

<template>
  <div class="machine-controls">
    <button type="button" @click="running = !running">{{ t(running ? messages.stop : messages.run) }}</button>
    <label :for="`${id}-angle`">
      <span>{{ t(machine.drive.label) }} <strong aria-hidden="true">{{ degrees }}°</strong></span>
      <input
        :id="`${id}-angle`"
        v-model.number="degrees"
        type="range"
        min="0"
        :max="lastDegree"
      >
    </label>
    <label :for="`${id}-explosion`">
      <span>{{ t(messages.explosion) }}</span>
      <input
        :id="`${id}-explosion`"
        v-model.number="explosion"
        type="range"
        min="0"
        max="1"
        step="0.01"
      >
    </label>
    <label v-if="hasCasing" class="toggle" :for="`${id}-see-through`">
      <input :id="`${id}-see-through`" v-model="seeThrough" type="checkbox">
      {{ t(messages.seeThrough) }}
    </label>
  </div>
</template>

<style scoped>
.machine-controls {
  display: grid;
  grid-template-columns: auto 1fr 1fr auto;
  align-items: center;
  gap: var(--space-s) var(--space-m);
  padding: var(--space-s) var(--space-m);
  border-top: 1px solid var(--line);
  background: var(--surface);
  font-size: var(--text-small);
}

label {
  display: grid;
  gap: var(--space-2xs);
}

strong {
  font-variant-numeric: tabular-nums;
}

button {
  min-width: 8rem;
  padding: var(--space-xs) var(--space-m);
  border: 0;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--on-accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

input {
  accent-color: var(--accent);
}

input[type='range'] {
  width: 100%;
  min-width: 0;
  margin: 0;
}

.toggle {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
}

@media (width < 48rem) {
  .machine-controls {
    /* The wider one holds the angle on one line, or the bar would jump while the machine runs */
    grid-template-columns: 3fr 2fr;
  }

  button,
  .toggle {
    order: -1;
  }

  button:not(:has(~ .toggle)) {
    grid-column: 1 / -1;
  }
}
</style>
