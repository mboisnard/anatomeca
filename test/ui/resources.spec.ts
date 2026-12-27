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

/** Counts the images, and the shadows computed for them: only their square map is this wide. */
async function countShadows(page: Page): Promise<void> {
  await page.addInitScript(() => {
    const { prototype } = WebGL2RenderingContext;
    // eslint-disable-next-line @typescript-eslint/unbound-method -- called below with the context it is called on
    const { viewport, fenceSync } = prototype;
    const drawn = { images: 0, shadows: 0 };
    prototype.viewport = function (x, y, width, height) {
      if (width === 2048 && height === 2048) drawn.shadows++;
      viewport.call(this, x, y, width, height);
    };
    prototype.fenceSync = function (condition, flags) {
      drawn.images++;
      return fenceSync.call(this, condition, flags);
    };
    Object.assign(window, { drawn });
  });
}

function drawn(page: Page): Promise<{ images: number; shadows: number }> {
  return page.evaluate<{ images: number; shadows: number }>('window.drawn');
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

  await page.getByRole('heading', { name: 'About this model' }).scrollIntoViewIfNeeded();

  await expect(page.locator('canvas')).not.toBeInViewport();
  await expect.poll(() => isAskingForImages(page), { timeout: 20_000 }).toBe(false);
});

test.describe('without motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('turning around a machine that stands still computes no shadow', async ({ page }) => {
    await countShadows(page);
    await openMachine(page);
    await expect.poll(async () => (await drawn(page)).shadows).toBeGreaterThan(0);
    const before = await drawn(page);

    await page.locator('canvas').press('ArrowRight');

    // Without a graphics card, the images already asked for can take several seconds
    await expect.poll(async () => (await drawn(page)).images, { timeout: 20_000 }).toBeGreaterThan(before.images);
    expect((await drawn(page)).shadows).toBe(before.shadows);
  });
});
