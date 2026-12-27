import type { Page } from '@playwright/test';
import { openMachine } from './machine-page.ts';
import { expect, test } from './page.ts';

/** Lets the test see whether the page keeps asking the browser for images, however slowly they are drawn. */
async function watchImageLoop(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const nextImage = window.requestAnimationFrame.bind(window);
    let asked = 0;
    window.requestAnimationFrame = (callback) => {
      asked++;
      return nextImage(callback);
    };
    async function isAskingForImages(): Promise<boolean> {
      const before = asked;
      // A loop asks again at each image, so two of them are enough to tell
      for (let i = 0; i < 2; i++) await new Promise(nextImage);
      return asked > before;
    }
    Object.assign(window, { isAskingForImages });
  });
}

function isAskingForImages(page: Page): Promise<boolean> {
  return page.evaluate<boolean>('window.isAskingForImages()');
}

function isFreed(canvas: HTMLCanvasElement | null): boolean | undefined {
  return canvas?.getContext('webgl2')?.isContextLost();
}

test('leaving a machine frees its graphics memory at once', async ({ page }) => {
  await openMachine(page);
  const canvas = await page.evaluateHandle(() => document.querySelector('canvas'));
  expect(await canvas.evaluate(isFreed)).toBe(false);

  await page.getByRole('link', { name: 'Anatomeca' }).click();

  await expect(page.getByRole('link', { name: 'Golf I GTI' })).toBeVisible();
  expect(await canvas.evaluate(isFreed)).toBe(true);
});

test('the page asks for no image while the machine is off screen', async ({ page }) => {
  await page.setViewportSize({ width: 412, height: 839 });
  await watchImageLoop(page);
  await openMachine(page);
  expect(await isAskingForImages(page)).toBe(true);

  await page.getByRole('heading', { name: 'The documents' }).scrollIntoViewIfNeeded();

  await expect(page.locator('canvas')).not.toBeInViewport();
  await expect.poll(() => isAskingForImages(page), { timeout: 20_000 }).toBe(false);
});
