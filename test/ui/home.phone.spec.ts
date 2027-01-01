import { catalogue } from '../../src/machines/catalogue.ts';
import { expect, test } from './page.ts';

/** On a computer the page is shorter: the browser, which looks far ahead, may already want them all. */
test('the home page leaves the pictures far below for later', async ({ page }) => {
  const first = `/images/${catalogue[0]?.card.id}.webp`;
  const last = `/images/${catalogue.at(-1)?.card.id}.webp`;
  const pictures: string[] = [];
  page.on('request', (request) => {
    if (request.url().endsWith('.webp')) pictures.push(request.url().replace(/.*\/anatomeca/, ''));
  });

  await page.goto('');
  await expect(page.locator('[data-v-app]')).toBeVisible();
  expect(pictures).toContain(first);
  expect(pictures).not.toContain(last);

  await page.getByRole('contentinfo').scrollIntoViewIfNeeded();
  await expect.poll(() => pictures).toContain(last);
});
