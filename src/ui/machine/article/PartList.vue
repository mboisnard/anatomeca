<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import { useLanguage } from '../../language/use-language.ts';
import { isTextBeside } from '../../layout.ts';
import PartSheet from './PartSheet.vue';

const { machine, texts, selected } = defineProps<{ machine: Machine; texts: MachineTexts; selected: string | null }>();
const emit = defineEmits<{ select: [part: string | null]; show: [] }>();

const { texts: site } = useLanguage();

const list = useTemplateRef<HTMLElement>('list');
const groups = computed(() => machine.groups.map((id) => ({
  id,
  parts: Object.keys(machine.parts).filter((part) => machine.parts[part]?.group === id),
})));

// On a phone, this would take the visitor away from the machine they have just touched
watch(() => selected, async (part) => {
  if (!part || !isTextBeside()) return;
  await nextTick();
  scrollTo(part, 'nearest');
}, { flush: 'post' });

function scrollTo(part: string, block: ScrollLogicalPosition = 'start'): void {
  list.value?.querySelector(`#${part}`)?.scrollIntoView({ block });
}
defineExpose({ scrollTo });

/** The browser opens and closes a sheet by itself, by mouse or keyboard: this only follows. */
function follow(part: string, { currentTarget }: Event): void {
  const opened = currentTarget instanceof HTMLDetailsElement && currentTarget.open;
  if (opened) emit('select', part);
  else if (part === selected) emit('select', null);
}
</script>

<template>
  <div ref="list">
    <section v-for="group in groups" :key="group.id">
      <h3>{{ texts.groups[group.id] }}</h3>
      <details
        v-for="id in group.parts"
        :id="id"
        :key="id"
        :open="id === selected"
        @toggle="follow(id, $event)"
      >
        <summary>{{ texts.parts[id]?.name }}</summary>
        <button type="button" @click="emit('show')">{{ site.showPart }}</button>
        <PartSheet :id="id" :machine="machine" :texts="texts" />
      </details>
    </section>
  </div>
</template>

<style scoped>
section {
  margin-bottom: var(--space-l);
}

h3 {
  color: var(--ink-soft);
  font-size: var(--text-small);
  font-weight: 600;
}

details {
  scroll-margin-block: var(--space-m);
  border-bottom: 1px solid var(--line);
}

details[open] {
  border-radius: var(--radius);
  background: var(--surface);
}

summary {
  padding: var(--space-xs) var(--space-m);
  border-radius: var(--radius);
  cursor: pointer;
}

summary:hover {
  color: var(--accent);
}

details[open] summary {
  color: var(--accent);
  font-size: var(--text-large);
  font-weight: 700;
}

button {
  margin: 0 var(--space-m) var(--space-xs);
  padding: var(--space-2xs) 0;
  border: 0;
  background: none;
  color: var(--accent);
  font: inherit;
  font-size: var(--text-small);
  font-weight: 600;
  cursor: pointer;
}

@media (width >= 60rem) {
  button {
    display: none;
  }
}
</style>
