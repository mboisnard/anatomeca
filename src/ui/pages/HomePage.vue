<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { catalogue } from '../../machines/catalogue.ts';
import SiteFooter from '../components/SiteFooter.vue';
import SiteHeader from '../components/SiteHeader.vue';
import VehiclePhoto from '../components/VehiclePhoto.vue';
import { useLanguage } from '../language/use-language.ts';
import { machinePath } from '../routing/addresses.ts';
import { usePageHead } from '../routing/use-page-head.ts';

const IMAGES = `${import.meta.env.BASE_URL}images/`;

const { language, texts } = useLanguage();
usePageHead({ title: () => texts.value.tagline, description: () => texts.value.intro });
</script>

<template>
  <div class="page">
    <SiteHeader />
    <main>
      <h1>{{ texts.tagline }}</h1>
      <p class="intro">{{ texts.intro }}</p>
      <ul>
        <li v-for="({ card }, i) in catalogue" :key="card.id">
          <RouterLink :to="machinePath(card.id, language)">
            <img
              :loading="i === 0 ? 'eager' : 'lazy'"
              :src="`${IMAGES}${card.id}.webp`"
              alt=""
              width="1200"
              height="800"
            >
            <div class="words">
              <header>
                <div>
                  <h2>{{ texts.cards[card.id]?.name }}</h2>
                  <p v-if="card.period" class="period">{{ card.period }}</p>
                </div>
                <VehiclePhoto v-if="card.photo" :id="card.id" />
              </header>
              <p>{{ texts.cards[card.id]?.summary }}</p>
              <strong>{{ texts.openMachine }}</strong>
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

a > img {
  display: block;
  width: 100%;
  height: auto;
}

.words {
  display: grid;
  gap: var(--space-s);
  padding: var(--space-m);
}

header {
  display: flex;
  justify-content: space-between;
  gap: var(--space-m);
}

.vehicle-photo {
  flex: none;
  align-self: start;
  width: 8rem;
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
