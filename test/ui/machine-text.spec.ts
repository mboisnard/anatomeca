import type { Page } from '@playwright/test';
import { MACHINE, sheet } from './machine-page.ts';
import { expect, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' }, expectedErrors: /Failed to load resource/ });

/** Without its 3D file: the text must stand on its own, and a slow graphics card has no say in it. */
async function openText(page: Page, address: string): Promise<void> {
  await page.route('**/models/*.glb', (route) => route.abort());
  await page.goto(address);
  await expect(page.getByRole('status')).toContainText(/cannot be shown|ne peut pas/);
}

test('a part opens and closes with the keyboard, one at a time', async ({ page }) => {
  await openText(page, `fr/${MACHINE}`);

  await sheet(page, 'camshaft').locator('summary').first().press('Enter');
  await expect(page).toHaveURL(/#camshaft$/);
  await sheet(page, 'piston').locator('summary').first().press('Enter');

  await expect(page).toHaveURL(/#piston$/);
  await expect(sheet(page, 'camshaft')).not.toHaveAttribute('open');
  await sheet(page, 'piston').locator('summary').first().press('Enter');
  await expect(page).not.toHaveURL(/#/);
});

test('a value leads to the document that proves it', async ({ page }) => {
  await openText(page, `${MACHINE}#connecting-rod`);
  const rod = sheet(page, 'connecting-rod');

  await rod.getByText('Published').first().click();

  await expect(rod.getByText('144 mm')).toBeVisible();
  await expect(rod.getByRole('link', { name: /A-5096/ }).first()).toHaveAttribute('href', /historicdb\.fia\.com/);
});

test('a value read in an unofficial copy says that it must be confirmed', async ({ page }) => {
  await openText(page, `${MACHINE}#piston-pin`);
  const pin = sheet(page, 'piston-pin');

  await pin.getByText('Published').first().click();

  await expect(pin.getByText('To be confirmed').first()).toBeVisible();
});

test('a visitor reports an error on the part they read', async ({ page }) => {
  await openText(page, `fr/${MACHINE}#piston`);

  const href = await sheet(page, 'piston').getByRole('link', { name: 'Signaler une erreur' }).getAttribute('href');
  const { pathname, searchParams } = new URL(href ?? '');

  expect(pathname).toBe('/mboisnard/anatomeca/issues/new');
  expect(searchParams.get('title')).toBe('Error: volkswagen-golf-gti-dx, piston');
  expect(searchParams.get('page')).toBe('https://mboisnard.github.io/anatomeca/fr/volkswagen-golf-gti-dx/#piston');
});
