<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue';
import type { Story } from '../../../core/story.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import DocumentList from '../DocumentList.vue';
import FoldedSection from '../FoldedSection.vue';
import SpeedSlider from '../SpeedSlider.vue';
import StoryText from './StoryText.vue';

const { story, texts, index } = defineProps<{ story: Story; texts: MachineTexts; index: number }>();
const emit = defineEmits<{ open: [index: number]; play: []; close: [] }>();
const speed = defineModel<number>('speed', { required: true });
const pointed = defineModel<string | null>('pointed', { required: true });

const { texts: site } = useLanguage();
const step = computed(() => story[index]);
const text = computed(() => (step.value ? texts.story[step.value.id] : undefined));
/** Each chapter is told by itself, from its first step to its last. */
const chapter = computed(() => story.filter((other) => other.chapter === step.value?.chapter));
const isFirst = computed(() => step.value === chapter.value.at(0));
const isLast = computed(() => step.value === chapter.value.at(-1));
const note = computed(() => texts.chapters?.[step.value?.chapter ?? '']?.note);

const panel = useTemplateRef<HTMLElement>('panel');
// The button that opened the story is gone: the keyboard goes on from here
onMounted(() => panel.value?.focus({ preventScroll: true }));

function goOn(): void {
  if (isLast.value) emit('close');
  else emit('open', index + 1);
}
</script>

<template>
  <section
    v-if="step && text"
    ref="panel"
    class="story-panel"
    tabindex="-1"
    :aria-label="site.learn"
  >
    <header>
      <span class="progress">{{ chapter.indexOf(step) + 1 }} / {{ chapter.length }}</span>
      <strong>{{ text.title }}</strong>
      <button type="button" class="plain" :aria-label="site.close" @click="emit('close')">×</button>
    </header>
    <div class="words" aria-live="polite">
      <p v-if="text.question" class="question">{{ text.question }}</p>
      <StoryText v-model:pointed="pointed" :text="text.text" />
      <FoldedSection :title="site.source">
        <p v-if="note">{{ note }}</p>
        <DocumentList :claims="step.citations.map((citation) => ({ citation }))" />
      </FoldedSection>
    </div>
    <footer>
      <button type="button" :disabled="isFirst" @click="emit('open', index - 1)">{{ site.previous }}</button>
      <button type="button" @click="emit('play')">{{ site.again }}</button>
      <button type="button" class="main" @click="goOn">{{ isLast ? site.finish : site.next }}</button>
      <SpeedSlider v-model="speed" />
    </footer>
  </section>
</template>

<style scoped>
.story-panel {
  padding: var(--space-s) var(--space-m);
  border-top: 1px solid var(--line);
  background: var(--surface);
}

/* It takes the focus so that the keyboard goes on from it, but nothing happens on the panel itself */
.story-panel:focus {
  outline: none;
}

header {
  display: flex;
  align-items: center;
  gap: var(--space-s);
}

strong {
  flex: 1;
  font-size: var(--text-large);
  line-height: 1.2;
}

.progress {
  color: var(--ink-soft);
  font-size: var(--text-small);
  font-variant-numeric: tabular-nums;
}

/* The same height at every step, or the machine would jump from one to the next */
.words {
  height: 9.5rem;
  max-width: 46rem;
  padding: var(--space-xs) 0;
  overflow-y: auto;
}

p {
  margin: 0 0 var(--space-xs);
}

.question {
  font-size: var(--text-small);
  font-weight: 600;
}

footer {
  display: grid;
  grid-template-columns: repeat(3, auto) minmax(0, 20rem);
  align-items: center;
  gap: var(--space-s);
}

button {
  padding: var(--space-xs) var(--space-m);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: none;
  color: var(--ink);
  font: inherit;
  font-size: var(--text-small);
  font-weight: 600;
  cursor: pointer;
}

button:disabled {
  color: var(--ink-soft);
  opacity: 0.6;
  cursor: default;
}

.main {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
}

.plain {
  padding: 0 var(--space-xs);
  border: 0;
  color: var(--accent);
  font-size: var(--text-large);
  line-height: 1;
}

@media (width < 48rem) {
  .words {
    height: 12rem;
  }

  footer {
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-xs);
  }

  footer button {
    padding: var(--space-xs);
  }

  .speed-slider {
    grid-column: 1 / -1;
  }
}
</style>
