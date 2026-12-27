<script setup lang="ts">
const { title } = defineProps<{ title: string }>();
</script>

<!-- What helps to go further, but not to understand: it waits for a click. -->
<template>
  <details class="folded-section">
    <summary>{{ title }}</summary>
    <div><slot /></div>
  </details>
</template>

<style scoped>
.folded-section {
  color: var(--ink-soft);
  font-size: var(--text-small);
}

summary {
  width: fit-content;
  padding-block: var(--space-2xs);
  cursor: pointer;
}

summary:hover {
  color: var(--accent);
}

div {
  padding: var(--space-2xs) 0 var(--space-s) var(--space-m);
}
</style>
