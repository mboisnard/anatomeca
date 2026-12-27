import { clickInTheMiddle, openMachine, sheet } from './machine-page.ts';
import { expect, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

test('a click on a part opens its sheet, and the address leads back to it', async ({ page }) => {
  await openMachine(page);

  await clickInTheMiddle(page);

  await expect(page).toHaveURL(/#alternator$/);
  await expect(sheet(page, 'alternator')).toHaveAttribute('open');
  await expect(sheet(page, 'alternator')).toBeInViewport();
});
