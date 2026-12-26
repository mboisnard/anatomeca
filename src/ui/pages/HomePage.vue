<script setup lang="ts">
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import { messages } from '../messages.ts';
import { useLanguage } from '../use-language.ts';
import { usePageHead } from '../use-page-head.ts';

const { t } = useLanguage();
usePageHead({ title: () => t(messages.tagline), description: () => t(messages.intro) });
</script>

<template>
  <div class="page">
    <SiteHeader />
    <main>
      <h1>{{ t(messages.tagline) }}</h1>
      <p class="intro">{{ t(messages.intro) }}</p>
      <h2>{{ t(messages.machines) }}</h2>
      <p>{{ t(messages.noMachine) }}</p>
    </main>
    <SiteFooter />
  </div>
</template>

<style scoped>
.page {
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: 100dvh;
}

main {
  width: min(100%, 64rem);
  margin-inline: auto;
  padding: var(--space-xl) var(--space-m);
}

.intro {
  max-width: 38rem;
  margin-bottom: var(--space-xl);
  font-size: var(--text-large);
}
</style>
