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

export async function clickInTheMiddle(page: Page): Promise<void> {
  const box = await page.locator('canvas').boundingBox();
  await page.locator('canvas').click({ position: { x: (box?.width ?? 0) / 2, y: (box?.height ?? 0) / 2 } });
}
