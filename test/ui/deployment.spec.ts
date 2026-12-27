import type { Page, Response } from '@playwright/test';
import { MACHINE } from './machine-page.ts';
import { expect, test } from './page.ts';

test.use({ contextOptions: { reducedMotion: 'reduce' }, expectedErrors: /Failed to load resource|dynamically imported/ });

const MODEL = '**/*.glb';
const VIEWER = '**/machine-view-*.js';

/** Once a new version is online, the files of the version before are gone, and its pages name other files. */
async function deployOver(page: Page, files: string): Promise<void> {
  await page.route(files, (route) => route.fulfill({ status: 404 }));
  await page.route(`**/${MACHINE}`, async (route) => {
    if (route.request().isNavigationRequest()) return route.fallback();
    const response = await route.fetch();
    await page.unroute(files);
    return route.fulfill({ response, body: (await response.text()).replaceAll(/\/app-.{8}\.js/g, '/app-newer123.js') });
  });
}

function countVisits(page: Page): Response[] {
  const visits: Response[] = [];
  page.on('response', (response) => {
    if (response.request().isNavigationRequest()) visits.push(response);
  });
  return visits;
}

for (const [name, files] of [['3D file', MODEL], ['viewer', VIEWER]] as const) {
  test(`a page whose ${name} was replaced by a new version opens that version, once`, async ({ page }) => {
    const visits = countVisits(page);
    await deployOver(page, files);

    await page.goto(`${MACHINE}#piston`);

    await expect(page.getByRole('button', { name: 'Learn step by step' })).toBeVisible();
    await expect(page.getByRole('status')).toBeHidden({ timeout: 20_000 });
    await expect(page).toHaveURL(/#piston$/);
    expect(visits).toHaveLength(2);
  });
}

test('a link to a machine that a new version replaced opens that version', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('[data-v-app]')).toBeVisible();
  await deployOver(page, '**/machine-data-*.js');

  await page.locator(`a[href$="${MACHINE}"]`).click();

  await expect(page.getByRole('heading', { name: 'About this model' })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${MACHINE}$`));
});

test('a file that is missing without a new version is told, and the page stays', async ({ page }) => {
  const visits = countVisits(page);
  await page.route(MODEL, (route) => route.fulfill({ status: 404 }));

  await page.goto(MACHINE);

  await expect(page.getByRole('status')).toContainText('cannot be shown');
  expect(visits).toHaveLength(1);
});

test('the 3D file changes its name with its content, so that no browser keeps the one before', async ({ page }) => {
  const request = page.waitForRequest(MODEL);

  await page.goto(MACHINE);

  expect((await request).url()).toMatch(/\/volkswagen-golf-gti-dx-.{8}\.glb$/);
});
