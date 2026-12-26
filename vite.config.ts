import { writeFileSync } from 'node:fs';
import vue from '@vitejs/plugin-vue';
import type {} from 'vite-ssg';
import { defineConfig } from 'vitest/config';
import { allPaths } from './src/ui/addresses.ts';
import { sitemap } from './src/ui/sitemap.ts';

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository
  base: '/anatomeca/',
  plugins: [vue()],
  ssgOptions: {
    // <path>/index.html, which GitHub Pages serves at <path>/
    dirStyle: 'nested',
    includedRoutes: () => allPaths(),
    onFinished: () => { writeFileSync('dist/sitemap.xml', sitemap()); },
  },
  test: {
    include: ['test/{unit,machines,harness}/**/*.test.ts'],
    testTimeout: 30_000,
  },
});
