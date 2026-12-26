<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue';
import type { Machine } from '../../core/machine.ts';
import type { Display, MachineView } from '../../viewer/machine-view.ts';
import { messages } from '../messages.ts';
import { useLanguage } from '../use-language.ts';

const { machine, display } = defineProps<{ machine: Machine; display: Display }>();
const emit = defineEmits<{ ready: []; select: [part: string | null] }>();

const { t } = useLanguage();
const canvas = useTemplateRef('canvas');
const view = shallowRef<MachineView>();
const failed = ref(false);
let left = false;

onMounted(async () => {
  try {
    await open();
  } catch {
    // No WebGL, or the file did not arrive: the page explains the machine without the view
    failed.value = true;
  }
});
onBeforeUnmount(() => {
  left = true;
  view.value?.dispose();
});
watch(() => display, (shown) => view.value?.show(shown));

async function open(): Promise<void> {
  // Three.js only loads here, once the page can already be read
  const { MachineView } = await import('../../viewer/machine-view.ts');
  if (!canvas.value) return;

  const modelUrl = `${import.meta.env.BASE_URL}models/${machine.id}.glb`;
  const opened = await MachineView.open(canvas.value, {
    machine,
    modelUrl,
    display,
    onPick: (part) => {
      emit('select', part);
    },
  });
  // The visitor may have left while the file was loading
  if (left) {
    opened.dispose();
    return;
  }
  view.value = opened;
  opened.show(display);
  emit('ready');
}
</script>

<template>
  <div class="machine-stage">
    <canvas ref="canvas" role="img" tabindex="0" :aria-label="t(messages.view)" />
    <p v-if="!view" role="status">{{ t(failed ? messages.noView : messages.loading) }}</p>
  </div>
</template>

<style scoped>
.machine-stage {
  position: relative;
  flex: 1;
  min-height: 0;
}

canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  cursor: grab;
}

canvas:active {
  cursor: grabbing;
}

canvas:focus-visible {
  outline-offset: -4px;
}

p {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  max-width: 26rem;
  margin: auto;
  padding: var(--space-m);
  color: var(--ink-soft);
  text-align: center;
}
</style>
