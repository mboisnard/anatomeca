<script setup lang="ts">
import { computed } from 'vue';
import type { Story } from '../../../core/story.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';

/** Where a visitor can start the scenario: at its first step, or at one of its chapters. */
const { story, chapters = {} } = defineProps<{ story: Story; chapters?: MachineTexts['chapters'] }>();
const emit = defineEmits<{ open: [index: number] }>();

const { texts: site } = useLanguage();
const entries = computed(() => [
  { index: 0, title: site.value.learn },
  ...Object.entries(chapters).map(([id, { title }]) => (
    { index: story.findIndex(({ chapter }) => chapter === id), title })),
]);
</script>

<template>
  <div class="story-entries">
    <button v-for="{ index, title } in entries" :key="index" type="button" @click="emit('open', index)">
      {{ title }}
    </button>
  </div>
</template>

<style scoped>
.story-entries {
  position: absolute;
  top: var(--space-m);
  left: var(--space-m);
  display: grid;
  justify-items: start;
  gap: var(--space-xs);
}

button {
  padding: var(--space-xs) var(--space-m);
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

/* The first one is where to begin: the others stay lighter, and leave the view to the machine */
button + button {
  padding: var(--space-2xs) var(--space-s);
  border-color: var(--line);
  font-size: var(--text-small);
}

/* A phone has little height: the chapters share a line, above the machine */
@media (width < 48rem) {
  .story-entries {
    grid-template-columns: repeat(2, max-content);
  }

  button:first-child {
    grid-column: 1 / -1;
  }
}
</style>
