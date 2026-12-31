import type { Page } from '@playwright/test';
import { catalogue } from '../../src/machines/catalogue.ts';
import { machinePath } from '../../src/ui/routing/addresses.ts';
import { MACHINE, sheet } from './machine-page.ts';
import { expect, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' }, expectedErrors: /Failed to load resource/ });

/** Without its 3D file: the text must stand on its own, and a slow graphics card has no say in it. */
async function openText(page: Page, address: string): Promise<void> {
  await page.route('**/*.glb', (route) => route.abort());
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

/** A new machine has nothing to add here. */
for (const { card: { id } } of catalogue) {
  test(`${id} explains before it cites: no document shows until the visitor asks`, async ({ page }) => {
    await openText(page, `.${machinePath(id, 'en')}`);
    const documents = page.locator('article a[href^="http"]');

    await expect(documents).not.toHaveCount(0);
    await expect(documents.filter({ visible: true })).toHaveCount(0);
  });
}

test('a value leads to the document that proves it', async ({ page }) => {
  await openText(page, `${MACHINE}#connecting-rod`);
  const rod = sheet(page, 'connecting-rod');
  await expect(rod.getByText('144 mm')).toBeVisible();

  await rod.getByText('Sources and details').click();

  const proof = rod.getByRole('listitem').filter({ hasText: 'A-5096' });
  await expect(proof).toHaveCount(1);
  await expect(proof).toContainText('Rod length, centre to centre');
  await expect(proof.getByRole('link')).toHaveAttribute('href', /historicdb\.fia\.com/);
});

test('an estimated value says so at first sight', async ({ page }) => {
  await openText(page, `${MACHINE}#distributor-rotor`);

  await expect(sheet(page, 'distributor-rotor').getByText('estimated', { exact: true }).first()).toBeVisible();
  await expect(sheet(page, 'distributor-rotor').locator('dd').filter({ hasText: /± [\d.]+ estimated$/ })).not.toHaveCount(0);
});

test('a value read in an unofficial copy says that it must be confirmed', async ({ page }) => {
  await openText(page, `${MACHINE}#piston-pin`);
  const pin = sheet(page, 'piston-pin');

  await pin.getByText('Sources and details').click();

  await expect(pin.getByText('To be confirmed').first()).toBeVisible();
});

test('a visitor reports an error on the part they read', async ({ page }) => {
  await openText(page, `fr/${MACHINE}#piston`);

  await sheet(page, 'piston').getByText('Sources et précisions').click();
  const href = await sheet(page, 'piston').getByRole('link', { name: 'Signaler une erreur' }).getAttribute('href');
  const { pathname, searchParams } = new URL(href ?? '');

  expect(pathname).toBe('/mboisnard/anatomeca/issues/new');
  expect(searchParams.get('title')).toBe('Error: volkswagen-golf-gti-dx, piston');
  expect(searchParams.get('page')).toBe('https://mboisnard.github.io/anatomeca/fr/volkswagen-golf-gti-dx/#piston');
});
