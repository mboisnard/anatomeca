<script setup lang="ts">
import { useId } from 'vue';
import { useLanguage } from '../language/use-language.ts';

const speed = defineModel<number>({ required: true });

const { texts } = useLanguage();
const id = useId();
</script>

<template>
  <label class="speed-slider" :for="id">
    <span class="ends">
      <span>{{ texts.slow }}</span>
      <span>{{ texts.speed }}</span>
      <span>{{ texts.fast }}</span>
    </span>
    <input
      :id="id"
      v-model.number="speed"
      type="range"
      min="0"
      max="1"
      step="0.01"
      :aria-label="texts.speed"
    >
  </label>
</template>

<style scoped>
.speed-slider {
  display: grid;
  gap: var(--space-2xs);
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

input {
  width: 100%;
  min-width: 0;
  margin: 0;
  accent-color: var(--accent);
}
</style>
