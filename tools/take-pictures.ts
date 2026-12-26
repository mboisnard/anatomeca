import { writeFileSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { createServer } from 'vite';
import { catalogue } from '../src/machines/catalogue.ts';

/** Takes the picture of each machine for the home page, from its own page: seen through, nothing selected. */
const PORT = 5180;
const SIZE = { width: 1200, height: 800 };
const VIEW_ALONE = '.machine-stage { position: fixed !important; inset: 0; z-index: 1; background: var(--paper); }';

const server = await createServer({ server: { port: PORT, strictPort: true } });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: SIZE, reducedMotion: 'reduce' });
  for (const { card: { id } } of catalogue) {
    await page.goto(`http://localhost:${PORT}/anatomeca/${id}/`);
    await page.getByRole('status').waitFor({ state: 'detached' });
    for (const toggle of await page.getByLabel('See through').all()) await toggle.check();
    await page.addStyleTag({ content: VIEW_ALONE });
    await page.waitForTimeout(1000);
    writeFileSync(`public/images/${id}.webp`, await toWebp(page, await page.screenshot()));
  }
} finally {
  await browser.close();
  await server.close();
}

/** Playwright only writes PNG and JPEG: the browser converts. */
async function toWebp(page: Page, png: Buffer): Promise<Buffer> {
  const address = await page.evaluate(async (source) => {
    const image = new Image();
    image.src = source;
    await image.decode();
    const canvas = document.createElement('canvas');
    [canvas.width, canvas.height] = [image.width, image.height];
    canvas.getContext('2d')?.drawImage(image, 0, 0);
    return canvas.toDataURL('image/webp', 0.86);
  }, `data:image/png;base64,${png.toString('base64')}`);
  return Buffer.from(address.slice(address.indexOf(',') + 1), 'base64');
}
