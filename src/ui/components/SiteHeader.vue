<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { translatePath } from '../addresses.ts';
import { SITE_NAME } from '../site.ts';
import { useLanguage } from '../use-language.ts';
import LanguageSelector from './LanguageSelector.vue';

const { language } = useLanguage();
</script>

<template>
  <header class="site-header">
    <RouterLink class="name" :to="translatePath('/', language)">{{ SITE_NAME }}</RouterLink>
    <LanguageSelector />
  </header>
</template>

<style scoped>
.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-m);
  padding: var(--space-s) var(--space-m);
  border-bottom: 1px solid var(--line);
}

.name {
  color: var(--ink);
  font-weight: 700;
  text-decoration: none;
}
</style>
