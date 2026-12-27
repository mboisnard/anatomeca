import { clickInTheMiddle, MIDDLE_PART, openMachine, sheet } from './machine-page.ts';
import { expect, expectAccessible, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('a touched part is explained next to the machine, then in full', async ({ page }) => {
  await openMachine(page);
  await expect(page.getByLabel('Pull apart')).toBeInViewport();

  await clickInTheMiddle(page);
  const card = page.getByRole('region', { name: MIDDLE_PART.name });
  await expect(card).toBeInViewport({ ratio: 1 });
  await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
  await expectAccessible(page);

  await card.getByRole('button', { name: 'Read more' }).click();
  await expect(sheet(page, MIDDLE_PART.id).locator('summary').first()).toBeInViewport();
  await sheet(page, MIDDLE_PART.id).getByRole('button', { name: 'Show in the 3D view' }).click();
  await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
});
