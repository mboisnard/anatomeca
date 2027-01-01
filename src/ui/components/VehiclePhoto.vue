<script setup lang="ts">
import { useLanguage } from '../language/use-language.ts';

const { id } = defineProps<{ id: string }>();

const PHOTOS = `${import.meta.env.BASE_URL}images/vehicles/`;

const { texts } = useLanguage();
</script>

<template>
  <img
    class="vehicle-photo"
    loading="lazy"
    :src="`${PHOTOS}${id}.webp`"
    :alt="texts.cards[id]?.vehicle"
    :title="texts.cards[id]?.vehicle"
    width="480"
    height="320"
  >
</template>

<style scoped>
.vehicle-photo {
  display: block;
  height: auto;
  border: 1px solid var(--line);
  border-radius: var(--radius);
}
</style>
