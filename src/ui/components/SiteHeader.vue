<script setup lang="ts">
import { RouterLink } from 'vue-router';
import LanguageSelector from '../language/LanguageSelector.vue';
import { useLanguage } from '../language/use-language.ts';
import { translatePath } from '../routing/addresses.ts';
import { SITE_NAME } from '../routing/site.ts';

const LOGO = `${import.meta.env.BASE_URL}favicon.svg`;

const { language } = useLanguage();
</script>

<template>
  <header class="site-header">
    <RouterLink class="name" :to="translatePath('/', language)">
      <img :src="LOGO" alt="" width="32" height="32">
      {{ SITE_NAME }}
    </RouterLink>
    <LanguageSelector />
  </header>
</template>

<style scoped>
.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-height);
  gap: var(--space-m);
  padding: 0 var(--space-m);
  border-bottom: 1px solid var(--line);
}

.name {
  display: flex;
  align-items: center;
  gap: var(--space-xs);
  color: var(--ink);
  font-weight: 700;
  text-decoration: none;
}
</style>
