import type { Locator, Page } from '@playwright/test';
import { expect, expectAccessible, test } from './page.ts';

const MACHINE = 'volkswagen-golf-gti-dx/';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

async function openMachine(page: Page, address = MACHINE): Promise<void> {
  await page.goto(address);
  await expect(page.getByRole('status')).toBeHidden({ timeout: 20_000 });
}

function sheet(page: Page, part: string): Locator {
  return page.locator(`details#${part}`);
}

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
  const image = await page.locator('canvas').screenshot();
  await expect.poll(async () => (await page.locator('canvas').screenshot()).equals(image)).toBe(false);

  expect(await wordsOf(page)).toBe(before);
});

test('a click on a part opens its sheet, and the address leads back to it', async ({ page }) => {
  await openMachine(page);
  const box = await page.locator('canvas').boundingBox();

  await page.locator('canvas').click({ position: { x: (box?.width ?? 0) / 2, y: (box?.height ?? 0) / 2 } });

  await expect(page).toHaveURL(/#alternator$/);
  await expect(sheet(page, 'alternator')).toHaveAttribute('open');
  await expect(sheet(page, 'alternator')).toBeInViewport();
});

test('a part opens and closes with the keyboard, one at a time', async ({ page }) => {
  await openMachine(page, `fr/${MACHINE}`);

  await sheet(page, 'camshaft').locator('summary').first().press('Enter');
  await expect(page).toHaveURL(/#camshaft$/);
  await sheet(page, 'piston').locator('summary').first().press('Enter');

  await expect(page).toHaveURL(/#piston$/);
  await expect(sheet(page, 'camshaft')).not.toHaveAttribute('open');
  await sheet(page, 'piston').locator('summary').first().press('Enter');
  await expect(page).not.toHaveURL(/#/);
});

test('a value leads to the document that proves it', async ({ page }) => {
  await openMachine(page, `${MACHINE}#connecting-rod`);
  const rod = sheet(page, 'connecting-rod');

  await rod.getByText('Published').first().click();

  await expect(rod.getByText('144 mm')).toBeVisible();
  await expect(rod.getByRole('link', { name: /A-5096/ }).first()).toHaveAttribute('href', /historicdb\.fia\.com/);
});

test('a value read in an unofficial copy says that it must be confirmed', async ({ page }) => {
  await openMachine(page, `${MACHINE}#piston-pin`);
  const pin = sheet(page, 'piston-pin');

  await pin.getByText('Published').first().click();

  await expect(pin.getByText('To be confirmed').first()).toBeVisible();
});

test('a visitor reports an error on the part they read', async ({ page }) => {
  await openMachine(page, `fr/${MACHINE}#piston`);

  const href = await sheet(page, 'piston').getByRole('link', { name: 'Signaler une erreur' }).getAttribute('href');
  const { pathname, searchParams } = new URL(href ?? '');

  expect(pathname).toBe('/mboisnard/anatomeca/issues/new');
  expect(searchParams.get('title')).toBe('Error: volkswagen-golf-gti-dx, piston');
  expect(searchParams.get('page')).toBe('https://mboisnard.github.io/anatomeca/fr/volkswagen-golf-gti-dx/#piston');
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
