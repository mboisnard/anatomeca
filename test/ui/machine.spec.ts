import type { Page } from '@playwright/test';
import { MACHINE, openMachine, sheet } from './machine-page.ts';
import { expect, expectAccessible, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** Software rendering is slow: an image is read once two in a row are the same. */
async function stillImage(page: Page): Promise<Buffer> {
  const canvas = page.locator('canvas');
  let last = await canvas.screenshot();
  await expect(async () => {
    const next = await canvas.screenshot();
    const still = next.equals(last);
    last = next;
    expect(still).toBe(true);
  }).toPass();
  return last;
}

/** Waits for the page to draw that many images: a slow computer takes the time it needs. */
async function images(page: Page, count: number): Promise<void> {
  await page.evaluate(async (left) => {
    for (let i = 0; i < left; i++) await new Promise(requestAnimationFrame);
  }, count);
}

function wordsOf(page: Page): Promise<string> {
  return page.locator('body').innerText();
}

test('the machine page is accessible, with a part open', async ({ page }) => {
  await openMachine(page, `${MACHINE}#piston`);

  await expect(sheet(page, 'piston')).toHaveAttribute('open');
  await expectAccessible(page);
});

test('a visitor turns the machine by its angle, pulls it apart and sees through it', async ({ page }) => {
  await openMachine(page);
  const assembled = await stillImage(page);

  await page.getByLabel('Crankshaft angle').fill('90');
  await expect(page.getByText('90°', { exact: true })).toBeVisible();
  await page.getByLabel('See through').check();
  const seenThrough = await stillImage(page);
  expect(seenThrough.equals(assembled)).toBe(false);

  await page.getByLabel('Pull apart').fill('1');
  expect((await stillImage(page)).equals(seenThrough)).toBe(false);
});

test('the machine runs and stops where it is', async ({ page }) => {
  await openMachine(page);
  const angle = page.getByLabel('Crankshaft angle');
  await expect(angle).toHaveValue('0');

  await page.getByRole('button', { name: 'Run' }).click();
  await expect(angle).toBeHidden();
  await page.getByRole('button', { name: 'Stop' }).click();

  await expect(angle).not.toHaveValue('0');
  const stopped = await angle.inputValue();
  await stillImage(page);
  await expect(angle).toHaveValue(stopped);
});

test('no text changes by itself while the machine runs', async ({ page }) => {
  await openMachine(page);
  await page.getByRole('button', { name: 'Run' }).click();
  await page.getByLabel('Speed').fill('1');

  const before = await wordsOf(page);
  await images(page, 20);

  expect(await wordsOf(page)).toBe(before);
});

test('the home page leads to the machine', async ({ page }) => {
  await page.goto('');

  await page.getByRole('link', { name: 'Golf I GTI' }).click();

  await expect(page).toHaveURL(new RegExp(MACHINE));
});

test.describe('without WebGL', () => {
  test.use({ expectedErrors: /WebGL/ });

  test('the parts stay explained', async ({ page }) => {
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto(`${MACHINE}#piston`);

    await expect(page.getByRole('status')).toContainText('cannot be shown');
    await expect(sheet(page, 'piston')).toContainText('push of the combustion');
  });
});
