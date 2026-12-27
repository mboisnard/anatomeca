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

<!-- Links and not buttons: a button never shares its line with the full stop that follows it. -->
<template>
  <p>
    <template v-for="(piece, i) in words" :key="i">
      <a
        v-if="piece.part"
        :href="`#${piece.part}`"
        :aria-current="piece.part === pointed"
        @click.prevent="toggle(piece.part)"
      >{{ piece.text }}</a>
      <template v-else>{{ piece.text }}</template>
    </template>
  </p>
</template>

<style scoped>
p {
  margin: 0;
}

a {
  color: inherit;
  text-decoration-color: var(--accent);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.2em;
}

a[aria-current='true'] {
  background: var(--accent);
  color: var(--on-accent);
}
</style>
