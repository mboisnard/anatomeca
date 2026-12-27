import { clickInTheMiddle, MIDDLE_PART, openMachine, sheet } from './machine-page.ts';
import { expect, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('a click on a part opens its sheet, and the address leads back to it', async ({ page }) => {
  await openMachine(page);

  await clickInTheMiddle(page);

  await expect(page).toHaveURL(new RegExp(`#${MIDDLE_PART.id}$`));
  await expect(sheet(page, MIDDLE_PART.id)).toHaveAttribute('open');
  await expect(sheet(page, MIDDLE_PART.id)).toBeInViewport();

  // Next to the machine, a click gives it back whole
  await page.locator('canvas').click({ position: { x: 5, y: 300 } });
  await expect(page).not.toHaveURL(/#/);
});
