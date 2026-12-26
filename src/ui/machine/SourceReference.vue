<script setup lang="ts">
import { computed } from 'vue';
import type { Citation, Source } from '../../core/source.ts';
import { sources } from '../../sources.ts';
import { useLanguage } from '../use-language.ts';

const { citation } = defineProps<{ citation: Citation }>();

const { t } = useLanguage();
const registry: Readonly<Record<string, Source>> = sources;
const source = computed(() => registry[citation.source]);
</script>

<template>
  <span v-if="source" class="source-reference">
    <a v-if="source.url" :href="source.url" :hreflang="source.language">{{ source.title }}</a>
    <a v-else :href="`#${citation.source}`">{{ source.title }}</a>
    ({{ source.publisher }}), {{ citation.page }}<template v-if="source.note">. {{ t(source.note) }}</template>
  </span>
</template>
