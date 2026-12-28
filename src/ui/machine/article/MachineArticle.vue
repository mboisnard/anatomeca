<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import VehiclePhoto from '../../components/VehiclePhoto.vue';
import { useLanguage } from '../../language/use-language.ts';
import FoldedSection from '../FoldedSection.vue';
import FactRow from './FactRow.vue';
import PartList from './PartList.vue';
import PhaseList from './PhaseList.vue';
import PhotoSource from './PhotoSource.vue';
import ProofSection from './ProofSection.vue';
import SourceList from './SourceList.vue';

const { machine, texts, selected } = defineProps<{ machine: Machine; texts: MachineTexts; selected: string | null }>();
const emit = defineEmits<{ select: [part: string | null]; showStage: [] }>();

const { texts: site } = useLanguage();
const card = computed(() => site.value.cards[machine.id]);
const claims = computed(() => [
  ...machine.summaryCitations.map((citation) => ({ citation, about: site.value.summary })),
  ...machine.principleCitations.map((citation) => ({ citation, about: site.value.howItWorks })),
  ...machine.phases?.citations.map((citation) => ({ citation, about: texts.phases?.label })) ?? [],
]);
const parts = useTemplateRef<InstanceType<typeof PartList>>('parts');

function scrollToPart(part: string): void {
  parts.value?.scrollTo(part);
}
defineExpose({ scrollToPart });
</script>

<template>
  <article>
    <header>
      <div>
        <h1>{{ card?.name }}</h1>
        <p v-if="machine.period" class="period">{{ machine.period }}</p>
      </div>
      <VehiclePhoto v-if="machine.photo" :id="machine.id" />
    </header>
    <p>{{ card?.summary }}</p>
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
    <PhaseList v-if="machine.phases && texts.phases" :phases="machine.phases" :texts="texts.phases" />
    <ProofSection :machine="machine" :texts="texts" :facts="machine.highlights" :claims="claims" />

    <h2>{{ site.parts }}</h2>
    <p class="note">{{ site.partsHint }}</p>
    <PartList
      ref="parts"
      :machine="machine"
      :texts="texts"
      :selected="selected"
      @select="emit('select', $event)"
      @show="emit('showStage')"
    />

    <h2>{{ site.about }}</h2>
    <FoldedSection :title="site.limits">
      <ul>
        <li v-for="limit in texts.limits" :key="limit">{{ limit }}</li>
      </ul>
    </FoldedSection>
    <FoldedSection :title="site.sources"><SourceList :machine="machine" /></FoldedSection>
    <FoldedSection v-if="machine.photo" :title="site.photo">
      <PhotoSource :photo="machine.photo" :vehicle="card?.vehicle" />
    </FoldedSection>
  </article>
</template>

<style scoped>
article {
  padding: var(--space-l) var(--space-m) var(--space-xl);
}

header {
  display: flex;
  justify-content: space-between;
  gap: var(--space-m);
  margin-bottom: var(--space-s);
}

.vehicle-photo {
  flex: none;
  align-self: start;
  width: 8rem;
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
  article {
    border-left: 1px solid var(--line);
  }
}
</style>
