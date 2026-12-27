<script setup lang="ts">
import type { Tone } from '../../../core/story.ts';

const { tone } = defineProps<{ tone: Tone }>();
</script>

<template>
  <span class="tone-mark" :style="{ background: `var(--tone-${tone})` }" aria-hidden="true" />
</template>

<style scoped>
.tone-mark {
  display: inline-block;
  width: 0.7em;
  height: 0.7em;
  margin-right: var(--space-2xs);
  border-radius: 50%;
}
</style>
