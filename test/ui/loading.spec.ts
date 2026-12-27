import type { Page } from '@playwright/test';
import { catalogue } from '../../src/machines/catalogue.ts';
import { machinePath } from '../../src/ui/addresses.ts';
import { expect, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' } });

/** The machines whose data the page asks for from now on, read in the names that vite.config.ts gives. */
function requestedMachines(page: Page): Set<string> {
  const machines = new Set<string>();
  page.on('request', (request) => {
    const machine = /\/machine-data-(.+)-.{8}\.js$/.exec(request.url())?.[1];
    if (machine) machines.add(machine);
  });
  return machines;
}

/** Vue marks the page once every script it needs has run. */
async function expectRunning(page: Page): Promise<void> {
  await expect(page.locator('[data-v-app]')).toBeVisible();
}

test('the home page requests the data of no machine', async ({ page }) => {
  const requested = requestedMachines(page);

  await page.goto('');
  await expectRunning(page);

  expect([...requested]).toEqual([]);
});

/** A new machine has nothing to add here. */
for (const { card: { id } } of catalogue) {
  test(`${id} requests its own data and no other, opened by its address or from the home page`, async ({ page }) => {
    const requested = requestedMachines(page);

    await page.goto(`.${machinePath(id, 'en')}`);
    await expectRunning(page);
    expect([...requested]).toEqual([id]);

    await page.goto('');
    await expectRunning(page);
    requested.clear();
    await page.locator(`a[href$="${machinePath(id, 'en')}"]`).click();
    await expect(page.getByRole('heading', { name: 'The documents' })).toBeVisible();
    expect([...requested]).toEqual([id]);
  });
}

test('a visitor only downloads the texts of their own language', async ({ page }) => {
  const [{ card: { id } }] = catalogue as [(typeof catalogue)[number]];
  const languages = new Set<string>();
  page.on('request', (request) => {
    const language = /\/(?:site|machine)-texts-(?:.+-)?([a-z]{2})-.{8}\.js$/.exec(request.url())?.[1];
    if (language) languages.add(language);
  });

  await page.goto(`.${machinePath(id, 'fr')}`);
  await expectRunning(page);
  expect([...languages]).toEqual(['fr']);

  await page.getByRole('link', { name: 'English' }).click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  expect([...languages]).toEqual(['fr', 'en']);
});
