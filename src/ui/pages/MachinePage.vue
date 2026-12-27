<script setup lang="ts">
import { computed, ref, useTemplateRef, watch } from 'vue';
import type { Machine } from '../../core/machine.ts';
import type { Step } from '../../core/story.ts';
import type { MachineTexts } from '../../core/text.ts';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import FactRow from '../machine/FactRow.vue';
import MachineControls from '../machine/MachineControls.vue';
import MachineStage from '../machine/MachineStage.vue';
import PartCard from '../machine/PartCard.vue';
import PartList from '../machine/PartList.vue';
import PhaseList from '../machine/PhaseList.vue';
import SourceList from '../machine/SourceList.vue';
import SourceReference from '../machine/SourceReference.vue';
import StoryPanel from '../machine/StoryPanel.vue';
import { useDrive } from '../machine/use-drive.ts';
import { useSelectedPart } from '../machine/use-selected-part.ts';
import { useStory } from '../machine/use-story.ts';
import { useLanguage } from '../use-language.ts';
import { usePageHead } from '../use-page-head.ts';

const { machine, texts } = defineProps<{ machine: Machine; texts: MachineTexts }>();

const { texts: site } = useLanguage();
const card = computed(() => site.value.cards[machine.id]);
usePageHead({ title: () => card.value?.name ?? '', description: () => card.value?.summary ?? '' });

const { driveAngle, running, speed, play, release } = useDrive(machine.drive.cycle);
const { index, step, answered, open, close } = useStory(() => machine);
const { selected, select } = useSelectedPart(() => machine);
const selectedTexts = computed(() => (selected.value ? texts.parts[selected.value] : undefined));
const stage = useTemplateRef('stage');
const list = useTemplateRef('list');
const explosion = ref(0);
const seeThrough = ref(false);
const display = computed(() => ({
  state: { driveAngle: driveAngle.value },
  explosion: explosion.value,
  seeThrough: seeThrough.value,
  selected: selected.value,
  step: step.value,
}));
const viewReady = ref(false);

watch([step, viewReady], ([shown, ready], [before]) => {
  if (!ready) return;
  if (shown) begin(shown);
  else {
    if (before) release();
    running.value = !prefersStill();
  }
});

/** A step that asks something waits at its first image, the others play by themselves. */
function begin({ id, span }: Step): void {
  explosion.value = 0;
  running.value = false;
  if (texts.story[id]?.question === undefined && !prefersStill()) play(span);
  else driveAngle.value = span[prefersStill() ? 1 : 0] % machine.drive.cycle;
}

/** A machine is alive when the page opens, unless the visitor asked their system for less motion. */
function prefersStill(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
</script>

<template>
  <SiteHeader />
  <main>
    <div ref="stage" class="stage">
      <MachineStage :machine="machine" :display="display" @ready="viewReady = true" @select="select" />
      <button v-if="!step" type="button" class="learn" @click="open(0)">{{ site.learn }}</button>
      <StoryPanel
        v-else
        v-model:speed="speed"
        v-model:answered="answered"
        :story="machine.story"
        :texts="texts.story"
        :index="index"
        @open="open"
        @play="play(step.span)"
        @close="close"
      />
      <PartCard
        v-if="selected && selectedTexts"
        :part="selectedTexts"
        @close="select(null)"
        @more="list?.scrollTo(selected)"
      />
      <MachineControls
        v-if="!step"
        v-model:running="running"
        v-model:speed="speed"
        v-model:drive-angle="driveAngle"
        v-model:explosion="explosion"
        v-model:see-through="seeThrough"
        :machine="machine"
        :label="texts.drive"
      />
    </div>
    <article>
      <h1>{{ card?.name }}</h1>
      <p v-if="machine.period" class="period">{{ machine.period }}</p>
      <p>{{ card?.summary }}</p>
      <p v-for="(citation, i) in machine.summaryCitations" :key="i" class="note">
        <SourceReference :citation="citation" />
      </p>
      <dl>
        <FactRow
          v-for="id in machine.highlights"
          :id="id"
          :key="id"
          :machine="machine"
          :texts="texts"
        />
      </dl>

      <h2>{{ site.howItWorks }}</h2>
      <p>{{ texts.principle }}</p>
      <p v-for="(citation, i) in machine.principleCitations" :key="i" class="note">
        <SourceReference :citation="citation" />
      </p>
      <PhaseList v-if="machine.phases && texts.phases" :phases="machine.phases" :texts="texts.phases" />

      <h2>{{ site.parts }}</h2>
      <p class="note">{{ site.partsHint }}</p>
      <PartList
        ref="list"
        :machine="machine"
        :texts="texts"
        :selected="selected"
        @select="select"
        @show="stage?.scrollIntoView()"
      />

      <h2>{{ site.limits }}</h2>
      <ul>
        <li v-for="limit in texts.limits" :key="limit">{{ limit }}</li>
      </ul>

      <h2>{{ site.sources }}</h2>
      <p class="note">{{ site.sourcesHint }}</p>
      <SourceList :machine="machine" />
    </article>
  </main>
  <SiteFooter />
</template>

<style scoped>
main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 27rem;
}

.stage {
  position: sticky;
  top: 0;
  display: flex;
  flex-direction: column;
  height: calc(100dvh - var(--header-height));
}

.learn {
  position: absolute;
  top: var(--space-m);
  left: var(--space-m);
  padding: var(--space-xs) var(--space-m);
  border: 1px solid var(--accent);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

article {
  padding: var(--space-l) var(--space-m) var(--space-xl);
  border-left: 1px solid var(--line);
}

h1 {
  font-size: var(--text-heading);
}

h2 {
  margin-top: var(--space-l);
  font-size: var(--text-large);
}

dl {
  margin: var(--space-m) 0 0;
}

ul {
  margin: 0;
  padding-left: var(--space-m);
}

.period,
.note {
  margin-bottom: var(--space-s);
  color: var(--ink-soft);
  font-size: var(--text-small);
}

@media (width >= 60rem) {
  .part-card {
    display: none;
  }
}

@media (width < 60rem) {
  main {
    grid-template-columns: minmax(0, 1fr);
  }

  /* The first line of the text shows below, so that the visitor knows there is more */
  .stage {
    position: relative;
    height: calc(100svh - var(--header-height) - var(--space-xl));
    border-bottom: 1px solid var(--line);
    background: var(--paper);
  }

  article {
    border-left: 0;
  }
}
</style>
