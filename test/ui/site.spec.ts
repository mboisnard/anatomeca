import { expect, test } from './page.ts';

test('the selector switches the page to French and back', async ({ page }) => {
  await page.goto('');

  await page.getByRole('link', { name: 'Français' }).click();
  await expect(page).toHaveURL(/\/anatomeca\/fr\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.getByRole('heading', { level: 1, name: 'L’anatomie des machines' })).toBeVisible();

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/\/anatomeca\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});

test('a shared link and a home screen find their images', async ({ page, request }) => {
  await page.goto('fr/');
  const addresses = await page.evaluate(() => [
    document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content,
    ...[...document.querySelectorAll<HTMLLinkElement>('link[rel*="icon"], link[rel="manifest"]')].map(({ href }) => href),
  ]);

  expect(addresses).toHaveLength(4);
  for (const address of addresses) {
    const { pathname } = new URL(address ?? '');
    expect((await request.get(pathname)).status(), pathname).toBe(200);
  }
});
