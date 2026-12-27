<script setup lang="ts">
import { computed, useTemplateRef } from 'vue';
import type { Machine } from '../../core/machine.ts';
import type { MachineTexts } from '../../core/text.ts';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import { useLanguage } from '../language/use-language.ts';
import MachineArticle from '../machine/article/MachineArticle.vue';
import MachineStage from '../machine/stage/MachineStage.vue';
import { useSelectedPart } from '../machine/use-selected-part.ts';
import { usePageHead } from '../routing/use-page-head.ts';

const { machine, texts } = defineProps<{ machine: Machine; texts: MachineTexts }>();

const { texts: site } = useLanguage();
const card = computed(() => site.value.cards[machine.id]);
usePageHead({ title: () => card.value?.name ?? '', description: () => card.value?.summary ?? '' });

const { selected, select } = useSelectedPart(() => machine);
const stage = useTemplateRef('stage');
const article = useTemplateRef('article');
</script>

<template>
  <SiteHeader />
  <main>
    <MachineStage
      ref="stage"
      :machine="machine"
      :texts="texts"
      :selected="selected"
      @select="select"
      @read-more="article?.scrollToPart($event)"
    />
    <MachineArticle
      ref="article"
      :machine="machine"
      :texts="texts"
      :selected="selected"
      @select="select"
      @show-stage="stage?.scrollIntoView()"
    />
  </main>
  <SiteFooter />
</template>

<style scoped>
main {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 27rem;
}

@media (width < 60rem) {
  main {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
