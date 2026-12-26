<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { machines } from '../../machines/catalogue.ts';
import { machinePath } from '../addresses.ts';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import { messages } from '../messages.ts';
import { useLanguage } from '../use-language.ts';
import { usePageHead } from '../use-page-head.ts';

const IMAGES = `${import.meta.env.BASE_URL}images/`;

const { language, t } = useLanguage();
usePageHead({ title: () => t(messages.tagline), description: () => t(messages.intro) });
</script>

<template>
  <div class="page">
    <SiteHeader />
    <main>
      <h1>{{ t(messages.tagline) }}</h1>
      <p class="intro">{{ t(messages.intro) }}</p>
      <ul>
        <li v-for="machine in machines" :key="machine.id">
          <RouterLink :to="machinePath(machine.id, language)">
            <img :src="`${IMAGES}${machine.id}.webp`" alt="" width="1200" height="800">
            <div>
              <h2>{{ t(machine.name) }}</h2>
              <p class="period">{{ machine.period }}</p>
              <p>{{ t(machine.summary.text) }}</p>
              <strong>{{ t(messages.openMachine) }}</strong>
            </div>
          </RouterLink>
        </li>
      </ul>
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
  padding: var(--space-l) var(--space-m) var(--space-xl);
}

.intro {
  max-width: 38rem;
  margin-bottom: var(--space-l);
  font-size: var(--text-large);
}

ul {
  display: grid;
  gap: var(--space-m);
  margin: 0;
  padding: 0;
  list-style: none;
}

a {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 20rem), 1fr));
  align-items: center;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  text-decoration: none;
}

a:hover {
  border-color: var(--accent);
}

img {
  display: block;
  width: 100%;
  height: auto;
}

a div {
  display: grid;
  gap: var(--space-s);
  padding: var(--space-m);
}

h2 {
  margin: 0;
  font-size: var(--text-heading);
}

.period {
  color: var(--ink-soft);
}

strong {
  color: var(--accent);
}
</style>
