import { writeFileSync } from 'node:fs';
import vue from '@vitejs/plugin-vue';
import type {} from 'vite-ssg';
import { defineConfig } from 'vitest/config';
import { allPaths } from './src/ui/routing/addresses.ts';
import { sitemap } from './src/ui/routing/sitemap.ts';

const MACHINE_ENTRY = /\/src\/machines\/([^/]+)\/index\.ts$/;

const SITE_TEXTS = /\/src\/(?:ui\/locales\/|machines\/[^/]+\/locales\/)([^/]+?)(?:\/card)?\.json$/;
const MACHINE_TEXTS = /\/src\/machines\/([^/]+)\/locales\/([^/]+)\/machine\.json$/;

/** One file for all that the site says in a language, and one per machine, instead of one per JSON file. */
function textsOf(path: string): string | null {
  const [, language] = SITE_TEXTS.exec(path) ?? [];
  const [, machine, machineLanguage] = MACHINE_TEXTS.exec(path) ?? [];
  if (machine) return `machine-texts-${machine}-${machineLanguage}`;
  return language ? `site-texts-${language}` : null;
}

/** size-limit.config.ts gives a budget to each machine: it finds them by this name. */
function chunkFileName({ facadeModuleId }: { facadeModuleId: string | null }): string {
  const machine = MACHINE_ENTRY.exec(facadeModuleId ?? '')?.[1];
  return `assets/${machine ? `machine-data-${machine}` : '[name]'}-[hash].js`;
}

export default defineConfig({
  // GitHub Pages serves the site under the name of the repository
  base: '/anatomeca/',
  plugins: [vue()],
  build: {
    rolldownOptions: {
      output: { chunkFileNames: chunkFileName, codeSplitting: { groups: [{ name: textsOf }] } },
    },
  },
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
