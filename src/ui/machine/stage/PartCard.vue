<script setup lang="ts">
import type { PartTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';

/** The part in short, next to the view: on a phone, its whole sheet is a screen further down. */
const { part } = defineProps<{ part: PartTexts }>();
const emit = defineEmits<{ close: []; more: [] }>();

const { texts } = useLanguage();
</script>

<template>
  <section class="part-card" :aria-label="part.name">
    <strong>{{ part.name }}</strong>
    <button type="button" class="close" :aria-label="texts.close" @click="emit('close')">×</button>
    <p>{{ part.role }}</p>
    <button type="button" class="more" @click="emit('more')">{{ texts.readMore }}</button>
  </section>
</template>

<style scoped>
.part-card {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: start;
  max-height: 32svh;
  padding: var(--space-s) var(--space-m);
  overflow-y: auto;
  border-top: 1px solid var(--line);
  background: var(--surface);
  font-size: var(--text-small);
}

strong {
  color: var(--accent);
  font-size: var(--text-large);
}

p {
  grid-column: 1 / -1;
  margin: var(--space-2xs) 0;
}

button {
  padding: var(--space-2xs) 0;
  border: 0;
  background: none;
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.close {
  min-width: var(--space-l);
  font-size: var(--text-large);
  line-height: 1;
}

.more {
  justify-self: start;
}
</style>
