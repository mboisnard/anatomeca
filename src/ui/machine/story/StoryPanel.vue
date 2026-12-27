<script setup lang="ts">
import { computed, onMounted, useTemplateRef } from 'vue';
import type { Story } from '../../../core/story.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import DocumentList from '../DocumentList.vue';
import FoldedSection from '../FoldedSection.vue';
import SpeedSlider from '../SpeedSlider.vue';
import StoryQuestion from './StoryQuestion.vue';
import StoryText from './StoryText.vue';

const { story, texts, index, mistaken } = defineProps<{
  story: Story;
  texts: MachineTexts;
  index: number;
  mistaken: string | null;
}>();
const emit = defineEmits<{ open: [index: number]; play: []; close: []; touch: [part: string] }>();
const speed = defineModel<number>('speed', { required: true });
const answered = defineModel<boolean>('answered', { required: true });
const pointed = defineModel<string | null>('pointed', { required: true });

const { texts: site } = useLanguage();
const step = computed(() => story[index]);
const text = computed(() => (step.value ? texts.story[step.value.id] : undefined));
const asks = computed(() => text.value?.question !== undefined && !answered.value);
const isLast = computed(() => index === story.length - 1);

const panel = useTemplateRef<HTMLElement>('panel');
// The button that opened the story is gone: the keyboard goes on from here
onMounted(() => panel.value?.focus({ preventScroll: true }));

function play(): void {
  answered.value = true;
  emit('play');
}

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
      <span class="progress">{{ index + 1 }} / {{ story.length }}</span>
      <strong>{{ text.title }}</strong>
      <button type="button" class="plain" :aria-label="site.close" @click="emit('close')">×</button>
    </header>
    <div class="words" aria-live="polite">
      <StoryQuestion
        v-if="asks"
        :step="step"
        :texts="texts"
        :mistaken="mistaken"
        @touch="emit('touch', $event)"
      />
      <template v-else>
        <StoryText v-model:pointed="pointed" :text="text.text" />
        <FoldedSection :title="site.source">
          <DocumentList :claims="step.citations.map((citation) => ({ citation }))" />
        </FoldedSection>
      </template>
    </div>
    <footer>
      <button type="button" :disabled="index === 0" @click="emit('open', index - 1)">{{ site.previous }}</button>
      <button type="button" :class="{ main: asks }" @click="play">{{ asks ? site.reveal : site.again }}</button>
      <button type="button" :class="{ main: !asks }" @click="goOn">{{ isLast ? site.finish : site.next }}</button>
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
  height: 7.5rem;
  max-width: 46rem;
  padding: var(--space-xs) 0;
  overflow-y: auto;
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
    height: 10.5rem;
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
