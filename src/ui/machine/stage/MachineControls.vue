<script setup lang="ts">
import { computed, useId } from 'vue';
import type { Machine } from '../../../core/machine.ts';
import type { MachineTexts } from '../../../core/text.ts';
import type { Casings } from '../../../viewer/visibility.ts';
import { useLanguage } from '../../language/use-language.ts';
import SpeedSlider from '../SpeedSlider.vue';
import AngleSlider from './AngleSlider.vue';
import SettingChoice from './SettingChoice.vue';

const { machine, texts: words, driveAngle, setting } = defineProps<{
  machine: Machine;
  texts: MachineTexts;
  driveAngle: number;
  setting: string | undefined;
}>();
const emit = defineEmits<{ turn: [angle: number]; select: [setting: string] }>();
const running = defineModel<boolean>('running', { required: true });
const speed = defineModel<number>('speed', { required: true });
const explosion = defineModel<number>('explosion', { required: true });
const casings = defineModel<Casings>('casings', { required: true });

const { texts } = useLanguage();
const id = useId();
const looks = computed((): Casings[] => [
  'whole',
  ...Object.values(machine.parts).some(({ casing }) => casing) ? ['glass' as const] : [],
  ...machine.cut ? ['cut' as const] : [],
  ...machine.pathAt ? ['path' as const] : [],
]);
</script>

<template>
  <div class="machine-controls">
    <button type="button" @click="running = !running">{{ running ? texts.stop : texts.run }}</button>
    <SpeedSlider v-if="running" v-model="speed" />
    <AngleSlider
      v-else
      :label="words.drive"
      :cycle="machine.drive.cycle"
      :model-value="driveAngle"
      @update:model-value="emit('turn', $event)"
    />
    <SettingChoice
      v-if="machine.selector && words.selector && setting !== undefined"
      :settings="machine.selector.settings"
      :texts="words.selector"
      :model-value="setting"
      @update:model-value="emit('select', $event)"
    />
    <label :for="`${id}-explosion`">
      <span>{{ texts.explosion }}</span>
      <input
        :id="`${id}-explosion`"
        v-model.number="explosion"
        type="range"
        min="0"
        max="1"
        step="0.01"
      >
    </label>
    <fieldset v-if="looks.length > 1">
      <legend>{{ texts.look }}</legend>
      <label v-for="look in looks" :key="look" :for="`${id}-${look}`">
        <input
          :id="`${id}-${look}`"
          v-model="casings"
          type="radio"
          :name="`${id}-look`"
          :value="look"
        >
        {{ texts.looks[look] }}
      </label>
    </fieldset>
  </div>
</template>

<style scoped>
.machine-controls {
  display: grid;
  grid-template-columns: auto 1fr 1fr auto;
  align-items: center;
  gap: var(--space-s) var(--space-m);
  padding: var(--space-s) var(--space-m);
  border-top: 1px solid var(--line);
  background: var(--surface);
  font-size: var(--text-small);
}

label {
  display: grid;
  gap: var(--space-2xs);
}

button {
  min-width: 8rem;
  padding: var(--space-xs) var(--space-m);
  border: 0;
  border-radius: var(--radius);
  background: var(--accent);
  color: var(--on-accent);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

input {
  accent-color: var(--accent);
}

input[type='range'] {
  width: 100%;
  min-width: 0;
  margin: 0;
}

fieldset {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2xs) var(--space-m);
  margin: 0;
  padding: 0;
  border: 0;
}

legend {
  padding: 0;
  margin-bottom: var(--space-2xs);
}

/* Five controls do not fit on one line */
.machine-controls:has(.setting-choice) {
  grid-template-columns: auto 1fr auto 1fr;
}

.setting-choice ~ fieldset {
  grid-column: 1 / -1;
}

fieldset label {
  display: flex;
  align-items: center;
  gap: var(--space-2xs);
  white-space: nowrap;
}

input[type='radio'] {
  margin: 0;
}

@media (width < 48rem) {
  .machine-controls {
    grid-template-columns: auto 3fr 2fr;
  }

  .machine-controls:has(.setting-choice) {
    grid-template-columns: auto 1fr;
  }

  button {
    min-width: 5rem;
  }

  fieldset {
    grid-column: 1 / -1;
    order: -1;
  }

  legend {
    display: none;
  }
}
</style>
