<script setup lang="ts">
import { computed, useId } from 'vue';
import { toDegrees, toRadians } from '../../../core/angle.ts';

const { label, cycle } = defineProps<{ label: string; cycle: number }>();
const angle = defineModel<number>({ required: true });

/** A gearbox is only back in place after thousands of turns: a slider that held them all would skip whole turns. */
const TWO_TURNS = 4 * Math.PI;

const id = useId();
const reach = Math.min(cycle, TWO_TURNS);
/** The turns around the angle where the machine stopped. They only change once it has left them. */
const start = computed((before = -Infinity): number => (
  angle.value >= before && angle.value <= before + reach ? before : Math.floor(angle.value / reach) * reach));
const degrees = computed({
  get: () => Math.round(toDegrees(angle.value - start.value)),
  set: (value) => {
    angle.value = start.value + toRadians(value);
  },
});
</script>

<template>
  <label class="angle-slider" :for="id">
    <span>{{ label }} <strong aria-hidden="true">{{ degrees }}°</strong></span>
    <input
      :id="id"
      v-model.number="degrees"
      type="range"
      min="0"
      :max="Math.round(toDegrees(reach))"
    >
  </label>
</template>

<style scoped>
.angle-slider {
  display: grid;
  gap: var(--space-2xs);
}

strong {
  font-variant-numeric: tabular-nums;
}

input {
  width: 100%;
  min-width: 0;
  margin: 0;
  accent-color: var(--accent);
}
</style>
