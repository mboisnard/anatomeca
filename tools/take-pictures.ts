import { writeFileSync } from 'node:fs';
import { chromium, type Page } from '@playwright/test';
import { createServer } from 'vite';
import { catalogue } from '../src/machines/catalogue.ts';

/** Takes the picture of each machine for the home page, from its own page: alone, cut open when it can be. */
const PORT = 5180;
const SIZE = { width: 1200, height: 800 };
const VIEW_ALONE = `
  body * { visibility: hidden; }
  .machine-canvas { position: fixed !important; inset: 0; }
  .machine-canvas canvas { visibility: visible; }
`;

const server = await createServer({ server: { port: PORT, strictPort: true } });
await server.listen();
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage({ viewport: SIZE, reducedMotion: 'reduce' });
  for (const { card: { id } } of catalogue) {
    await page.goto(`http://localhost:${PORT}/anatomeca/${id}/`);
    // The controls come with the view. Without this wait, a slow page would be taken as it loads
    await page.getByRole('button', { name: 'Run' }).waitFor();
    await page.getByRole('status').waitFor({ state: 'detached' });
    for (const look of await page.getByLabel('Cut open').all()) await look.check();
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
