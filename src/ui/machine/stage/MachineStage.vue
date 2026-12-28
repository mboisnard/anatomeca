<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { Step } from '../../../core/story.ts';
import type { MachineTexts } from '../../../core/text.ts';
import type { Casings } from '../../../viewer/visibility.ts';
import StoryEntries from '../story/StoryEntries.vue';
import StoryPanel from '../story/StoryPanel.vue';
import { useStory } from '../story/use-story.ts';
import MachineCanvas from './MachineCanvas.vue';
import MachineControls from './MachineControls.vue';
import PartCard from './PartCard.vue';
import { useDrive } from './use-drive.ts';
import { useOnScreen } from './use-on-screen.ts';

/** The machine and all that acts on it. What changes at each image stays in here, away from the text of the page. */
const { machine, texts, selected } = defineProps<{ machine: Machine; texts: MachineTexts; selected: string | null }>();
const emit = defineEmits<{ select: [part: string | null]; readMore: [part: string] }>();

const stage = useTemplateRef<HTMLElement>('stage');
const { driveAngle, running, speed, selection, select, turnTo, place, play, release } = useDrive(
  { cycle: machine.drive.cycle, selector: machine.selector },
  useOnScreen(stage),
);
const { index, step, pointed, open, close } = useStory(() => machine);
const explosion = ref(0);
const casings = ref<Casings>('whole');
const viewReady = ref(false);
const selectedTexts = computed(() => (selected ? texts.parts[selected] : undefined));
const display = computed(() => ({
  state: { driveAngle: driveAngle.value, selection: selection.value },
  explosion: explosion.value,
  casings: casings.value,
  selected: step.value ? pointed.value : selected,
  step: step.value,
}));

watch([step, viewReady], ([shown, ready], [before]) => {
  if (!ready) return;
  if (shown) begin(shown);
  else {
    if (before) release();
    running.value = !prefersStill();
  }
});

/** Each step plays by itself as soon as it opens. */
function begin(shown: Step): void {
  explosion.value = 0;
  running.value = false;
  if (prefersStill()) place(shown.span[1], shown.settings?.[1]);
  else play(shown);
}

/** A machine is alive when the page opens, unless the visitor asked their system for less motion. */
function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Within the scenario, a touch stays in its step. */
function pick(part: string | null): void {
  if (step.value) pointed.value = part;
  else emit('select', part);
}

function scrollIntoView(): void {
  stage.value?.scrollIntoView();
}
defineExpose({ scrollIntoView });
</script>

<template>
  <div ref="stage" class="machine-stage">
    <MachineCanvas :machine="machine" :display="display" @ready="viewReady = true" @select="pick" />
    <StoryPanel
      v-if="step"
      v-model:speed="speed"
      v-model:pointed="pointed"
      :story="machine.story"
      :texts="texts"
      :index="index"
      @open="open"
      @play="play(step)"
      @close="close"
    />
    <template v-else>
      <StoryEntries :story="machine.story" :chapters="texts.chapters" @open="open" />
      <PartCard
        v-if="selected && selectedTexts"
        :part="selectedTexts"
        @close="emit('select', null)"
        @more="emit('readMore', selected)"
      />
      <MachineControls
        v-model:running="running"
        v-model:speed="speed"
        v-model:explosion="explosion"
        v-model:casings="casings"
        :machine="machine"
        :texts="texts"
        :drive-angle="driveAngle"
        :setting="selection?.next ?? selection?.to"
        @turn="turnTo"
        @select="select($event, prefersStill())"
      />
    </template>
  </div>
</template>

<style scoped>
.machine-stage {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  height: calc(100dvh - var(--header-height));
}

@media (width >= 60rem) {
  .part-card {
    display: none;
  }
}

@media (width < 60rem) {
  /* The first line of the text shows below, so that the visitor knows there is more */
  .machine-stage {
    position: relative;
    height: calc(100svh - var(--header-height) - var(--space-xl));
    border-bottom: 1px solid var(--line);
  }
}
</style>
