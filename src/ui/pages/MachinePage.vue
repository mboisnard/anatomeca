<script setup lang="ts">
import { computed, ref } from 'vue';
import type { Machine } from '../../core/machine.ts';
import type { MachineTexts } from '../../core/text.ts';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import FactRow from '../machine/FactRow.vue';
import MachineControls from '../machine/MachineControls.vue';
import MachineStage from '../machine/MachineStage.vue';
import PartList from '../machine/PartList.vue';
import PhaseList from '../machine/PhaseList.vue';
import SourceList from '../machine/SourceList.vue';
import SourceReference from '../machine/SourceReference.vue';
import StateStrip from '../machine/StateStrip.vue';
import { useDrive } from '../machine/use-drive.ts';
import { useSelectedPart } from '../machine/use-selected-part.ts';
import { useLanguage } from '../use-language.ts';
import { usePageHead } from '../use-page-head.ts';

const { machine, texts } = defineProps<{ machine: Machine; texts: MachineTexts }>();

const { texts: site } = useLanguage();
const card = computed(() => site.value.cards[machine.id]);
usePageHead({ title: () => card.value?.name ?? '', description: () => card.value?.summary ?? '' });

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

/** A machine is alive when the page opens, unless the visitor asked their system for less motion. */
function start(): void {
  running.value = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
</script>

<template>
  <SiteHeader />
  <main>
    <div class="stage">
      <StateStrip :machine="machine" :texts="texts" :state="display.state" />
      <MachineStage :machine="machine" :display="display" @ready="start" @select="select" />
      <MachineControls
        v-model:running="running"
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
      <PartList :machine="machine" :texts="texts" :selected="selected" @select="select" />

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
