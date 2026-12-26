<script setup lang="ts">
import { messages } from '../messages.ts';
import { REPOSITORY_URL } from '../site.ts';
import { useLanguage } from '../use-language.ts';

const { t } = useLanguage();
</script>

<template>
  <footer class="site-footer">
    <p>{{ t(messages.independent) }}</p>
    <a :href="REPOSITORY_URL">{{ t(messages.sourceCode) }}</a>
  </footer>
</template>

<style scoped>
.site-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-s) var(--space-m);
  padding: var(--space-m);
  border-top: 1px solid var(--line);
  color: var(--ink-soft);
  font-size: var(--text-small);
}
</style>
