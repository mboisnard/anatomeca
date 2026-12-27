import type { Locator, Page } from '@playwright/test';
import { expect } from './page.ts';

export const MACHINE = 'volkswagen-golf-gti-dx/';
/** The part that a click in the middle of the view reaches. A new part can move the view, and change it. */
export const MIDDLE_PART = { id: 'alternator-rotor', name: 'Alternator rotor and its pulley' };

export async function openMachine(page: Page, address = MACHINE): Promise<void> {
  await page.goto(address);
  await expect(page.getByRole('status')).toBeHidden({ timeout: 20_000 });
}

export function sheet(page: Page, part: string): Locator {
  return page.locator(`details#${part}`);
}

export function clickInTheMiddle(page: Page): Promise<void> {
  return clickAt(page, 0.5, 0.5);
}

/** From 0 to 1, from the left and from the top of the view. */
export async function clickAt(page: Page, x: number, y: number): Promise<void> {
  const box = await page.locator('canvas').boundingBox();
  await page.locator('canvas').click({ position: { x: (box?.width ?? 0) * x, y: (box?.height ?? 0) * y } });
}

/** Software rendering is slow: an image is read once two in a row are the same. */
export async function stillImage(page: Page): Promise<Buffer> {
  const canvas = page.locator('canvas');
  let last = await canvas.screenshot();
  await expect(async () => {
    const next = await canvas.screenshot();
    const still = next.equals(last);
    last = next;
    expect(still).toBe(true);
  }).toPass();
  return last;
}
