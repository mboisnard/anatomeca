import vue from '@vitejs/plugin-vue';
import type {} from 'vite-ssg';
import { defineConfig } from 'vitest/config';
import { pagePaths } from './src/ui/page-paths.ts';

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository
  base: '/anatomeca/',
  plugins: [vue()],
  ssgOptions: {
    // <path>/index.html, which GitHub Pages serves at <path>/
    dirStyle: 'nested',
    includedRoutes: () => pagePaths(),
  },
  test: {
    include: ['test/{unit,harness}/**/*.test.ts'],
    testTimeout: 30_000,
  },
});
