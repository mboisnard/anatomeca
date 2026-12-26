<script setup lang="ts">
import { computed, nextTick, useTemplateRef, watch } from 'vue';
import type { Machine } from '../../core/machine.ts';
import { useLanguage } from '../use-language.ts';
import PartSheet from './PartSheet.vue';

const { machine, selected } = defineProps<{ machine: Machine; selected: string | null }>();
const emit = defineEmits<{ select: [part: string | null] }>();

const { t } = useLanguage();
const list = useTemplateRef<HTMLElement>('list');
const groups = computed(() => Object.entries(machine.groups).map(([id, name]) => ({
  id,
  name,
  parts: Object.entries(machine.parts).filter(([, { group }]) => group === id),
})));

watch(() => selected, async (part) => {
  if (!part) return;
  await nextTick();
  list.value?.querySelector(`#${part}`)?.scrollIntoView({ block: 'nearest' });
}, { flush: 'post' });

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
      <h3>{{ t(group.name) }}</h3>
      <details
        v-for="[id, part] in group.parts"
        :id="id"
        :key="id"
        :open="id === selected"
        @toggle="follow(id, $event)"
      >
        <summary>{{ t(part.name) }}</summary>
        <PartSheet :id="id" :machine="machine" />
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
  scroll-margin-block: var(--stage-height, 0) var(--space-m);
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
</style>
