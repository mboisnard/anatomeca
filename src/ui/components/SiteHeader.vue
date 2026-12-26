<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { messages } from '../messages.ts';
import { SITE_NAME } from '../site.ts';
import { useLanguage } from '../use-language.ts';

const route = useRoute();
const { language, otherLanguage, t } = useLanguage();
const samePage = computed(() => ({
  path: route.path.replace(`/${language.value}/`, `/${otherLanguage.value}/`),
  hash: route.hash,
}));
</script>

<template>
  <header class="site-header">
    <RouterLink class="name" :to="`/${language}/`">{{ SITE_NAME }}</RouterLink>
    <RouterLink :to="samePage" :lang="otherLanguage" :hreflang="otherLanguage">
      {{ t(messages.switchLanguage) }}
    </RouterLink>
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
