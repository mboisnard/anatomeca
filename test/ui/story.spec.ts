import { catalogue } from '../../src/machines/catalogue.ts';
import { machinePath } from '../../src/ui/routing/addresses.ts';
import { clickAt, MACHINE, openMachine } from './machine-page.ts';
import { expect, expectAccessible, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

const LOW = 400;

/** A new machine has nothing to add here. */
for (const { card: { id }, load } of catalogue) {
  const { story } = await load();
  const starts = story.filter(({ chapter }, i) => chapter !== story[i - 1]?.chapter || i === 0);

  for (const { id: start, chapter = 'its scenario' } of starts) {
    const address = `.${machinePath(id, 'en')}#learn-${start}`;

    test(`${id} opens ${chapter} next to the machine`, async ({ page }) => {
      await openMachine(page, address);
      const panel = page.getByRole('region', { name: 'Learn step by step' });

      await expect(panel).toBeInViewport({ ratio: 1 });
      await expect(page.locator('canvas')).toBeInViewport({ ratio: 1 });
      await expect(panel.getByRole('button', { name: 'Back' })).toBeDisabled();
      await expectAccessible(page);
    });

    test(`${id} tells ${chapter} from the first step to the last`, async ({ page, viewport }) => {
      // Each step draws the whole machine by software: a low window keeps the layout, with far fewer pixels to draw
      await page.setViewportSize({ width: viewport?.width ?? 0, height: LOW });
      await openMachine(page, address);
      const panel = page.getByRole('region', { name: 'Learn step by step' });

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
}

test('the scenario opens at its first step', async ({ page }) => {
  await openMachine(page);
  await page.getByRole('button', { name: 'Learn step by step' }).click();

  await expect(page).toHaveURL(/#learn-inside$/);
});

test('a chapter opens at its own first step, says what its sources describe, and lets the visitor go on', async ({ page }) => {
  await openMachine(page, MACHINE);
  await page.getByRole('button', { name: 'Follow the oil' }).click();
  const panel = page.getByRole('region', { name: 'Learn step by step' });

  await expect(page).toHaveURL(/#learn-oil-pump$/);
  await expect(panel).toContainText('1 / 5');
  await expect(panel).toContainText('Which part turns the pump');
  await panel.getByRole('button', { name: 'Next' }).click();
  await expect(panel).toContainText('2 / 5');
  await expect(panel).toContainText('The report describes the 1.5 litre diesel');
  await expect(panel.getByText('The report describes the 1.5 litre diesel')).toBeHidden();
  await panel.getByText('Source', { exact: true }).click();
  await expect(panel.getByText('The report describes the 1.5 litre diesel')).toBeVisible();
  await expectAccessible(page);
});

test('a link opens a step, which shows its question with its answer and can be played again', async ({ page }) => {
  await openMachine(page, `${MACHINE}#learn-power`);
  const panel = page.getByRole('region', { name: 'Learn step by step' });

  await expect(panel).toContainText('What can it push?');
  await expect(panel).toContainText('Only the piston');
  await expect(panel.getByRole('button', { name: 'Play again' })).toBeEnabled();
});

test('touching the machine shows a part alone, and never leaves the step', async ({ page }) => {
  await openMachine(page, `${MACHINE}#learn-power`);

  const piston = page.getByRole('region', { name: 'Learn step by step' }).getByRole('link', { name: 'piston' });

  // Under the rings of the first piston, at the bottom of its stroke. The camera takes a moment to reach it
  await expect(async () => {
    await clickAt(page, 0.5, 0.87);
    await expect(piston).toHaveAttribute('aria-current', 'true', { timeout: 1000 });
  }).toPass({ timeout: 20_000 });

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
