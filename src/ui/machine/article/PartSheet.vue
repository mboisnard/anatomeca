<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import { errorReportUrl, pageUrl } from '../../routing/site.ts';
import FactRow from './FactRow.vue';
import ProofSection from './ProofSection.vue';

const { machine, texts, id } = defineProps<{ machine: Machine; texts: MachineTexts; id: string }>();

const { language, texts: site } = useLanguage();
const route = useRoute();
const part = computed(() => machine.parts[id]);
const text = computed(() => texts.parts[id]);
const claims = computed(() => (part.value
  ? [
      { citation: part.value.furtherReading, about: site.value.goFurther },
      ...part.value.roleCitations.map((citation) => ({ citation, about: site.value.role })),
      ...part.value.failureCitations?.map((citation) => ({ citation, about: site.value.failure })) ?? [],
    ]
  : []));
const reportUrl = computed(() => errorReportUrl({
  address: `${pageUrl(route.path, language.value)}#${id}`,
  subject: `${machine.id}, ${id}`,
}));
</script>

<template>
  <div v-if="part && text" class="part-sheet">
    <p>{{ text.role }}</p>
    <template v-if="text.failure">
      <h4>{{ site.failure }}</h4>
      <p>{{ text.failure }}</p>
    </template>
    <dl v-if="part.facts.length">
      <FactRow
        v-for="fact in part.facts"
        :id="fact"
        :key="fact"
        :machine="machine"
        :texts="texts"
      />
    </dl>
    <ProofSection :machine="machine" :texts="texts" :facts="part.facts" :claims="claims">
      <h4>{{ site.simplification }}</h4>
      <p>{{ text.simplification }}</p>
      <template #end>
        <p class="report"><a :href="reportUrl">{{ site.reportError }}</a></p>
      </template>
    </ProofSection>
  </div>
</template>

<style scoped>
.part-sheet {
  padding: 0 var(--space-m) var(--space-m);
}

h4 {
  margin: var(--space-s) 0 0;
  font-size: var(--text-small);
}

h4 + p {
  margin-bottom: var(--space-s);
}

.report {
  margin: var(--space-s) 0 0;
}

dl {
  margin: var(--space-s) 0;
  border-bottom: 1px solid var(--line);
}
</style>
