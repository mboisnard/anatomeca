<script setup lang="ts">
import type { Step } from '../../../core/story.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import FoldedSection from '../FoldedSection.vue';

const { step, texts, mistaken } = defineProps<{ step: Step; texts: MachineTexts; mistaken: string | null }>();
const emit = defineEmits<{ touch: [part: string] }>();

const { texts: site } = useLanguage();
</script>

<template>
  <p class="question">{{ texts.story[step.id]?.question }}</p>
  <template v-if="step.answers">
    <p v-if="mistaken">{{ site.wrongAnswer }}{{ site.colon }}<strong>{{ texts.parts[mistaken]?.name }}</strong></p>
    <p v-else>{{ site.touchAnswer }}</p>
    <!-- For the keyboard, and for a part too small to touch -->
    <FoldedSection :title="site.answerByName">
      <div class="names">
        <button v-for="part in step.parts" :key="part" type="button" @click="emit('touch', part)">
          {{ texts.parts[part]?.name }}
        </button>
      </div>
    </FoldedSection>
  </template>
</template>

<style scoped>
p {
  margin: 0;
}

.question {
  font-weight: 600;
}

.names {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-xs);
}

button {
  padding: var(--space-2xs) var(--space-s);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: none;
  color: var(--ink);
  font: inherit;
  cursor: pointer;
}
</style>
