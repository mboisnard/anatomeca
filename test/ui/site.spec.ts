import { expect, expectAccessible, test } from './page.ts';

const HOME = { fr: 'L’anatomie des machines', en: 'The anatomy of machines' };

for (const [language, title] of Object.entries(HOME)) {
  test(`the home page in ${language} is served as its own accessible page`, async ({ page }) => {
    const response = await page.goto(`${language}/`);

    expect(response?.status()).toBe(200);
    expect(await response?.text()).toContain(title);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
    await expectAccessible(page);
  });
}

test('the root offers both languages', async ({ page }) => {
  await page.goto('');
  await expectAccessible(page);

  await page.getByRole('link', { name: 'Français' }).click();

  await expect(page).toHaveURL(/\/anatomeca\/fr\/$/);
});

test('a page switches to the same page in the other language', async ({ page }) => {
  await page.goto('fr/');

  await page.getByRole('link', { name: 'English' }).click();

  await expect(page).toHaveURL(/\/anatomeca\/en\/$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
