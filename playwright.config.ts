import { createHash } from 'node:crypto';
import { defineConfig, devices } from '@playwright/test';

/** Each worktree has a port of its own: on a shared one, the tests of a branch would open the site of another. */
const PORT = 20_000 + createHash('sha256').update(import.meta.dirname).digest().readUInt16BE() % 10_000;

export default defineConfig({
  testDir: 'test/ui',
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}/anatomeca/`,
    // Chromium no longer falls back to software WebGL by itself
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  projects: [
    { name: 'desktop', testIgnore: '*.phone.spec.ts', use: { ...devices['Desktop Chrome'] } },
    { name: 'phone', testIgnore: '*.desktop.spec.ts', use: { ...devices['Pixel 7'] } },
  ],
  webServer: { command: `vite preview --port ${PORT} --strictPort`, port: PORT, reuseExistingServer: false },
});
