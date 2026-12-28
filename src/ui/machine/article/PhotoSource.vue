<script setup lang="ts">
import type { PhotoCredit } from '../../../core/machine.ts';
import { useLanguage } from '../../language/use-language.ts';

const { photo, vehicle } = defineProps<{ photo: PhotoCredit; vehicle: string | undefined }>();

const { texts } = useLanguage();
</script>

<template>
  <p>
    {{ vehicle }}.
    <a :href="photo.url">{{ texts.photoBy }} {{ photo.author }}</a>,
    {{ texts.cropped }},
    <a v-if="photo.licence" :href="photo.licence.url">{{ photo.licence.name }}</a>
    <template v-else>{{ texts.publicDomain }}</template>.
  </p>
</template>
