import { openMachine, stillImage } from './machine-page.ts';
import { expect, expectAccessible, test } from './page.ts';

const GEARBOX = 'renault-twingo-jh1/';
const GEARBOXES = [
  { path: GEARBOX, gear: 'Vitesse' },
  { path: 'gm-thm400-cucv/', gear: 'Rapport' },
];

test.describe('for a visitor who wants no motion', () => {
  test.use({ contextOptions: { reducedMotion: 'reduce' } });

  for (const { path, gear: label } of GEARBOXES) {
    describeGearbox(path, label);
  }
});

function describeGearbox(path: string, gearInFrench: string): void {
  test(`each gear of ${path} shows which wheels carry the torque`, async ({ page }) => {
    await openMachine(page, path);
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

  test(`every control fits next to ${path}, in the longest language`, async ({ page }) => {
    await openMachine(page, `fr/${path}`);

    for (const label of ['Entière', 'Couple', 'Angle du moteur', 'Éclater', gearInFrench]) {
      await expect(page.getByLabel(label)).toBeInViewport({ ratio: 1 });
    }
  });
}

test('a stopped gearbox turns until the gear is in, then stops again', async ({ page }) => {
  await openMachine(page, GEARBOX);
  await page.getByRole('button', { name: 'Stop' }).click();

  await page.getByRole('combobox', { name: 'Gear' }).selectOption('First');

  await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Run' })).toBeVisible({ timeout: 20_000 });
  await expect(page.getByRole('combobox', { name: 'Gear' })).toHaveValue('first');
});
