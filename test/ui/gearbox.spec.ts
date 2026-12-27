import { openMachine, stillImage } from './machine-page.ts';
import { expect, expectAccessible, test } from './page.ts';

const GEARBOX = 'renault-twingo-jh1/';

test.describe('for a visitor who wants no motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  test('each gear shows which wheels carry the torque', async ({ page }) => {
    await openMachine(page, GEARBOX);
    const gear = page.getByRole('combobox', { name: 'Gear' });
    await expect(gear).toHaveValue('neutral');
    await expect(gear).toBeInViewport({ ratio: 1 });
    await page.getByLabel('Torque').check();
    const neutral = await stillImage(page);

    await gear.selectOption('Third');
    const third = await stillImage(page);
    await gear.selectOption('Reverse');
    const reverse = await stillImage(page);

    expect(third.equals(neutral)).toBe(false);
    expect(reverse.equals(third)).toBe(false);
    await expectAccessible(page);
  });

  test('every control fits next to the machine, in the longest language', async ({ page }) => {
    await openMachine(page, `fr/${GEARBOX}`);

    for (const label of ['Entière', 'Couple', 'Angle du moteur', 'Éclater', 'Vitesse']) {
      await expect(page.getByLabel(label)).toBeInViewport({ ratio: 1 });
    }
  });
});

test('a stopped gearbox turns until the gear is in, then stops again', async ({ page }) => {
  await openMachine(page, GEARBOX);
  await page.getByRole('button', { name: 'Stop' }).click();

  await page.getByRole('combobox', { name: 'Gear' }).selectOption('First');

  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('combobox', { name: 'Gear' })).toHaveValue('first');
});
