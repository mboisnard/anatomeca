<script setup lang="ts">
import { useLanguage } from '../language/use-language.ts';
import { REPOSITORY_URL } from '../routing/site.ts';

const { texts } = useLanguage();
</script>

<template>
  <footer class="site-footer">
    <p>{{ texts.independent }}</p>
    <a :href="REPOSITORY_URL">{{ texts.sourceCode }}</a>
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
