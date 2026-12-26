<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Machine } from '../../core/machine.ts';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import FactRow from '../machine/FactRow.vue';
import MachineControls from '../machine/MachineControls.vue';
import MachineStage from '../machine/MachineStage.vue';
import PartList from '../machine/PartList.vue';
import PhaseList from '../machine/PhaseList.vue';
import PhaseStrip from '../machine/PhaseStrip.vue';
import SourceList from '../machine/SourceList.vue';
import SourceReference from '../machine/SourceReference.vue';
import { useDrive } from '../machine/use-drive.ts';
import { useSelectedPart } from '../machine/use-selected-part.ts';
import { messages } from '../messages.ts';
import { useLanguage } from '../use-language.ts';
import { usePageHead } from '../use-page-head.ts';

const { machine } = defineProps<{ machine: Machine }>();

const { t } = useLanguage();
usePageHead({ title: () => t(machine.name), description: () => t(machine.summary) });

const { driveAngle, running } = useDrive(machine.drive.cycle);
const { selected, select } = useSelectedPart(() => machine);
const explosion = ref(0);
const seeThrough = ref(false);
const display = computed(() => ({
  state: { driveAngle: driveAngle.value },
  explosion: explosion.value,
  seeThrough: seeThrough.value,
  selected: selected.value,
}));
const highlights = computed(() => machine.highlights.flatMap((id) => machine.facts[id] ?? []));

/** A machine is alive when the page opens, unless the visitor asked their system for less motion. */
function start(): void {
  running.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
</script>

<template>
  <SiteHeader />
  <main>
    <div class="stage">
      <PhaseStrip v-if="machine.phases" :phases="machine.phases" :state="display.state" />
      <MachineStage :machine="machine" :display="display" @ready="start" @select="select" />
      <MachineControls
        v-model:running="running"
        v-model:drive-angle="driveAngle"
        v-model:explosion="explosion"
        v-model:see-through="seeThrough"
        :drive-label="machine.drive.label"
        :cycle="machine.drive.cycle"
      />
    </div>
    <article>
      <h1>{{ t(machine.name) }}</h1>
      <p v-if="machine.period" class="period">{{ machine.period }}</p>
      <p>{{ t(machine.summary) }}</p>
      <p v-for="(citation, i) in machine.summaryCitations" :key="i" class="note">
        <SourceReference :citation="citation" />
      </p>
      <dl>
        <FactRow v-for="fact in highlights" :key="fact.label.en" :fact="fact" />
      </dl>

      <h2>{{ t(messages.howItWorks) }}</h2>
      <p>{{ t(machine.principle.text) }}</p>
      <p v-for="(citation, i) in machine.principle.citations" :key="i" class="note">
        <SourceReference :citation="citation" />
      </p>
      <PhaseList v-if="machine.phases" :phases="machine.phases" />

      <h2>{{ t(messages.parts) }}</h2>
      <p class="note">{{ t(messages.partsHint) }}</p>
      <PartList :machine="machine" :selected="selected" @select="select" />

      <h2>{{ t(messages.limits) }}</h2>
      <ul>
        <li v-for="limit in machine.limits" :key="limit.en">{{ t(limit) }}</li>
      </ul>

      <h2>{{ t(messages.sources) }}</h2>
      <p class="note">{{ t(messages.sourcesHint) }}</p>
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

@media (width < 60rem) {
  main {
    --stage-height: 58svh;

    grid-template-columns: minmax(0, 1fr);
  }

  .stage {
    height: var(--stage-height);
    border-bottom: 1px solid var(--line);
    background: var(--paper);
  }

  article {
    border-left: 0;
  }
}
</style>
