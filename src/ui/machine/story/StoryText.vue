<script setup lang="ts">
import { computed } from 'vue';
import { linkedWords } from './linked-words.ts';

const { text } = defineProps<{ text: string }>();
/** The part that the visitor asked to see alone, if any. */
const pointed = defineModel<string | null>('pointed', { required: true });

const words = computed(() => linkedWords(text));

function toggle(part: string): void {
  pointed.value = pointed.value === part ? null : part;
}
</script>

<template>
  <p>
    <template v-for="(piece, i) in words" :key="i">
      <button
        v-if="piece.part"
        type="button"
        :aria-pressed="piece.part === pointed"
        @click="toggle(piece.part)"
      >
        {{ piece.text }}
      </button>
      <template v-else>{{ piece.text }}</template>
    </template>
  </p>
</template>

<style scoped>
p {
  margin: 0;
}

button {
  display: inline;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: inherit;
  text-decoration: underline;
  text-decoration-color: var(--accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.2em;
  cursor: pointer;
}

button[aria-pressed='true'] {
  background: var(--accent);
  color: var(--on-accent);
}
</style>
