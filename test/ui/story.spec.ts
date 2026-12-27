import { catalogue } from '../../src/machines/catalogue.ts';
import { machinePath } from '../../src/ui/routing/addresses.ts';
import { clickAt, MACHINE, openMachine } from './machine-page.ts';
import { expect, expectAccessible, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** A new machine has nothing to add here. */
for (const { card: { id } } of catalogue) {
  test(`${id} tells its scenario from the first step to the last`, async ({ page }) => {
    await openMachine(page, `.${machinePath(id, 'en')}`);
    await page.getByRole('button', { name: 'Learn step by step' }).click();
    const panel = page.getByRole('region', { name: 'Learn step by step' });

    await expect(panel).toBeInViewport({ ratio: 1 });
    await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
    await expectAccessible(page);
    while (await panel.getByRole('button', { name: 'Next' }).isVisible()) {
      const { hash } = new URL(page.url());
      await panel.getByRole('button', { name: 'Next' }).click();
      await expect.poll(() => new URL(page.url()).hash).not.toBe(hash);
    }
    await panel.getByRole('button', { name: 'Finish' }).click();

    await expect(panel).toBeHidden();
    await expect(page).not.toHaveURL(/#/);
  });
}

test('a link opens a step, which asks its question before it answers', async ({ page }) => {
  await openMachine(page, `${MACHINE}#learn-power`);
  const panel = page.getByRole('region', { name: 'Learn step by step' });

  await expect(panel).toContainText('What can it push?');
  await expect(panel).not.toContainText('Only the piston');
  await panel.getByRole('button', { name: 'Show me' }).click();

  await expect(panel).toContainText('Only the piston');
  await expect(panel.getByRole('button', { name: 'Play again' })).toBeVisible();
});

test('a wrong part is named, and the right one answers', async ({ page }) => {
  await openMachine(page, `${MACHINE}#learn-power`);
  const panel = page.getByRole('region', { name: 'Learn step by step' });
  await expect(panel).toContainText('Touch the part in the 3D view.');

  await panel.getByText('Or choose it by name').click();
  await expectAccessible(page);
  await panel.getByRole('button', { name: 'Camshaft' }).press('Enter');
  await expect(panel).toContainText('Not this one: Camshaft');

  await panel.getByRole('button', { name: 'Piston', exact: true }).press('Enter');
  await expect(panel).toContainText('Only the piston');
});

test('touching the machine answers, and never leaves the step', async ({ page }) => {
  await openMachine(page, `${MACHINE}#learn-power`);

  // On a piston, on a computer as on a phone
  await clickAt(page, 0.45, 0.6);

  await expect(page.getByRole('region', { name: 'Learn step by step' })).toContainText('Only the piston');
  await expect(page).toHaveURL(/#learn-power$/);
});

test('a word of a step shows its part alone, without leaving the step', async ({ page }) => {
  await openMachine(page, `${MACHINE}#learn-intake`);
  const panel = page.getByRole('region', { name: 'Learn step by step' });
  const valve = panel.getByRole('link', { name: 'inlet valve' });

  await valve.click();
  await expect(valve).toHaveAttribute('aria-current', 'true');
  await expect(page).toHaveURL(/#learn-intake$/);
  await expectAccessible(page);

  await panel.getByRole('button', { name: 'Next' }).click();
  await panel.getByRole('button', { name: 'Back' }).click();
  await expect(valve).toHaveAttribute('aria-current', 'false');
});
