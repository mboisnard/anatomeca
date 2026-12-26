<script setup lang="ts">
import { useHead } from '@unhead/vue';
import { RouterLink } from 'vue-router';
import { messages } from '../messages.ts';
import { SITE_NAME } from '../site.ts';

useHead({
  htmlAttrs: { lang: 'en' },
  title: `${SITE_NAME} | ${messages.tagline.en}, ${messages.tagline.fr.toLowerCase()}`,
  meta: [{ name: 'description', content: `${messages.intro.en} ${messages.intro.fr}` }],
});
</script>

<template>
  <main>
    <h1>{{ SITE_NAME }}</h1>
    <nav aria-label="Language, langue">
      <RouterLink to="/fr/" lang="fr">
        <strong>Français</strong>
        {{ messages.tagline.fr }}
      </RouterLink>
      <RouterLink to="/en/" lang="en">
        <strong>English</strong>
        {{ messages.tagline.en }}
      </RouterLink>
    </nav>
  </main>
</template>

<style scoped>
main {
  display: grid;
  place-content: center;
  gap: var(--space-l);
  min-height: 100dvh;
  padding: var(--space-m);
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-m);
}

a {
  display: grid;
  gap: var(--space-2xs);
  min-width: 16rem;
  padding: var(--space-m);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  text-decoration: none;
}

a:hover {
  border-color: var(--accent);
}

strong {
  font-size: var(--text-large);
}
</style>
