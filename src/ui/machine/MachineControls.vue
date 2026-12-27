<script setup lang="ts">
import { computed, useId } from 'vue';
import type { Machine } from '../../core/machine.ts';
import { useLanguage } from '../use-language.ts';

const { machine, label } = defineProps<{ machine: Machine; label: string }>();
const running = defineModel<boolean>('running', { required: true });
const speed = defineModel<number>('speed', { required: true });
const driveAngle = defineModel<number>('driveAngle', { required: true });
const explosion = defineModel<number>('explosion', { required: true });
const seeThrough = defineModel<boolean>('seeThrough', { required: true });

const { texts } = useLanguage();
const id = useId();
const lastDegree = computed(() => Math.round((machine.drive.cycle * 180) / Math.PI));
const hasCasing = computed(() => Object.values(machine.parts).some(({ casing }) => casing));
const degrees = computed({
  get: () => Math.round((driveAngle.value * 180) / Math.PI),
  set: (value) => {
    driveAngle.value = (value * Math.PI) / 180;
  },
});
</script>

<template>
  <div class="machine-controls">
    <button type="button" @click="running = !running">{{ running ? texts.stop : texts.run }}</button>
    <label v-if="running" :for="`${id}-speed`">
      <span class="ends">
        <span>{{ texts.slow }}</span>
        <span>{{ texts.speed }}</span>
        <span>{{ texts.fast }}</span>
      </span>
      <input
        :id="`${id}-speed`"
        v-model.number="speed"
        type="range"
        min="0"
        max="1"
        step="0.01"
        :aria-label="texts.speed"
      >
    </label>
    <label v-else :for="`${id}-angle`">
      <span>{{ label }} <strong aria-hidden="true">{{ degrees }}°</strong></span>
      <input
        :id="`${id}-angle`"
        v-model.number="degrees"
        type="range"
        min="0"
        :max="lastDegree"
      >
    </label>
    <label :for="`${id}-explosion`">
      <span>{{ texts.explosion }}</span>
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
      {{ texts.seeThrough }}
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

.ends {
  display: flex;
  justify-content: space-between;
  gap: var(--space-xs);
}

.ends span:not(:nth-child(2)) {
  color: var(--ink-soft);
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
