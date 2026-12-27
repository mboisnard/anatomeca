<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import { errorReportUrl, pageUrl } from '../../routing/site.ts';
import SourceReference from '../SourceReference.vue';
import FactRow from './FactRow.vue';

const { machine, texts, id } = defineProps<{ machine: Machine; texts: MachineTexts; id: string }>();

const { language, texts: site } = useLanguage();
const route = useRoute();
const part = computed(() => machine.parts[id]);
const text = computed(() => texts.parts[id]);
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
    <h4>{{ site.goFurther }}</h4>
    <p><SourceReference :citation="part.furtherReading" /></p>
    <h4>{{ site.simplification }}</h4>
    <p>{{ text.simplification }}</p>
    <h4>{{ site.source }}</h4>
    <ul>
      <li v-for="(citation, i) in [...part.roleCitations, ...part.failureCitations ?? []]" :key="i">
        <SourceReference :citation="citation" />
      </li>
    </ul>
    <p class="report"><a :href="reportUrl">{{ site.reportError }}</a></p>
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

h4 ~ p,
ul {
  font-size: var(--text-small);
}

ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.report {
  margin-top: var(--space-m);
}

dl {
  margin: var(--space-s) 0;
  border-bottom: 1px solid var(--line);
}
</style>
