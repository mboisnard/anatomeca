<script setup lang="ts">
import { useId } from 'vue';
import type { Selector } from '../../../core/selector.ts';
import type { MachineTexts } from '../../../core/text.ts';

/** What the visitor can set besides the angle, such as the gear of a gearbox. */
const { settings, texts } = defineProps<{
  settings: Selector['settings'];
  texts: NonNullable<MachineTexts['selector']>;
}>();
const setting = defineModel<string>({ required: true });

const id = useId();
</script>

<template>
  <label class="setting-choice" :for="id">
    <span>{{ texts.label }}</span>
    <select :id="id" v-model="setting">
      <option v-for="option in settings" :key="option" :value="option">{{ texts.settings[option] }}</option>
    </select>
  </label>
</template>

<style scoped>
.setting-choice {
  display: grid;
  gap: var(--space-2xs);
}

select {
  padding: var(--space-2xs) var(--space-xs);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
}
</style>
