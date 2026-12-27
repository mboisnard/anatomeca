import { createHash } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

/** Each worktree has a port of its own: on a shared one, the tests of a branch would open the site of another. */
const PORT = 20_000 + createHash('sha256').update(import.meta.dirname).digest().readUInt16BE() % 10_000;

export default defineConfig({
  testDir: 'test/ui',
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  // Any test may run on any computer: the CI shares them evenly, however many machines the catalogue holds
  fullyParallel: true,
  // Two tests at once share the cores that draw the machine: each one becomes too slow, a different one each time
  workers: process.env.CI ? 1 : '50%',
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/anatomeca/`,
    // Chromium no longer falls back to software WebGL by itself
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', testIgnore: '*.phone.spec.ts', use: { ...devices['Desktop Chrome'] } },
    // The layout of a phone, without its dense screen: that is four times the pixels to draw, for nothing to check
    { name: 'phone', testIgnore: '*.desktop.spec.ts', use: { ...devices['Pixel 7'], deviceScaleFactor: 1 } },
  ],
  webServer: { command: `vite preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: false },
});
