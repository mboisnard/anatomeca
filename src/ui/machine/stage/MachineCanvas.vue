<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef, useTemplateRef, watch } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { Display, MachineView } from '../../../viewer/machine-view.ts';
import { useLanguage } from '../../language/use-language.ts';
import { openNewVersion } from '../../routing/new-version.ts';
import { modelAddress } from './model-address.ts';

const { machine, display } = defineProps<{ machine: Machine; display: Display }>();
const emit = defineEmits<{ ready: []; select: [part: string | null] }>();

const { texts } = useLanguage();
const canvas = useTemplateRef('canvas');
const view = shallowRef<MachineView>();
const failed = ref(false);
const leaving = new AbortController();

onMounted(async () => {
  try {
    await open();
  } catch {
    if (leaving.signal.aborted) return;
    // No WebGL, or a file did not arrive: the page explains the machine without the view
    failed.value = !await openNewVersion(window.location.href);
  }
});
onBeforeUnmount(() => {
  leaving.abort();
  view.value?.dispose();
});
watch(() => display, (shown) => view.value?.show(shown));

/** Three.js and the model only load here, once the page can already be read, and at the same time. */
async function open(): Promise<void> {
  const [{ MachineView }, model] = await Promise.all([
    import('../../../viewer/machine-view.ts'),
    fetchModel(modelAddress(machine.id)),
  ]);
  if (!canvas.value) return;

  const opened = await MachineView.open(canvas.value, {
    machine,
    model,
    display,
    onPick: (part) => {
      emit('select', part);
    },
  });
  // The visitor may have left while the model was being read
  if (leaving.signal.aborted) {
    opened.dispose();
    return;
  }
  view.value = opened;
  opened.show(display);
  emit('ready');
}

async function fetchModel(url: string): Promise<ArrayBuffer> {
  const response = await fetch(url, { signal: leaving.signal });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response.arrayBuffer();
}
</script>

<template>
  <div class="machine-canvas">
    <canvas ref="canvas" role="img" tabindex="0" :aria-label="texts.view" />
    <p v-if="!view" role="status">{{ failed ? texts.noView : texts.loading }}</p>
  </div>
</template>

<style scoped>
.machine-canvas {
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
