import { allPaths, languageOf } from '../../src/ui/routing/addresses.ts';
import { expect, expectAccessible, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** Every page of the site goes through this test: a new machine has nothing to add here. */
for (const path of allPaths()) {
  test(`${path} is served as its own accessible page, and shows its machine`, async ({ page }) => {
    const response = await page.goto(`.${path}`);

    expect(response?.status()).toBe(200);
    expect(await response?.text()).toContain('<h1');
    await expect(page.locator('html')).toHaveAttribute('lang', languageOf(path));
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('status')).toHaveCount(0, { timeout: 20_000 });
    await expectAccessible(page);
  });
}
