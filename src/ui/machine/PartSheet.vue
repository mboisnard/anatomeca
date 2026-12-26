<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import type { Machine } from '../../core/machine.ts';
import { messages } from '../messages.ts';
import { errorReportUrl, pageUrl } from '../site.ts';
import { useLanguage } from '../use-language.ts';
import FactRow from './FactRow.vue';
import SourceReference from './SourceReference.vue';

const { machine, id } = defineProps<{ machine: Machine; id: string }>();

const { language, t } = useLanguage();
const route = useRoute();
const part = computed(() => machine.parts[id]);
const facts = computed(() => part.value?.facts.flatMap((factId) => machine.facts[factId] ?? []) ?? []);
const reportUrl = computed(() => errorReportUrl({
  address: `${pageUrl(route.path, language.value)}#${id}`,
  subject: `${machine.name.en}, ${part.value?.name.en ?? id}`,
}));
</script>

<template>
  <div v-if="part" class="part-sheet">
    <p>{{ t(part.role.text) }}</p>
    <template v-if="part.failure">
      <h4>{{ t(messages.failure) }}</h4>
      <p>{{ t(part.failure.text) }}</p>
    </template>
    <dl v-if="facts.length">
      <FactRow v-for="fact in facts" :key="fact.label.en" :fact="fact" />
    </dl>
    <h4>{{ t(messages.goFurther) }}</h4>
    <p><SourceReference :citation="part.furtherReading" /></p>
    <h4>{{ t(messages.simplification) }}</h4>
    <p>{{ t(part.simplification) }}</p>
    <h4>{{ t(messages.source) }}</h4>
    <ul>
      <li v-for="(citation, i) in [...part.role.citations, ...part.failure?.citations ?? []]" :key="i">
        <SourceReference :citation="citation" />
      </li>
    </ul>
    <p class="report"><a :href="reportUrl">{{ t(messages.reportError) }}</a></p>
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
