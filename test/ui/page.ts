import { AxeBuilder } from '@axe-core/playwright';
import { expect, test as base } from '@playwright/test';

/** A page that fails its test on any console error: a broken shader would otherwise only show as an odd image. */
export const test = base.extend<{ expectedErrors: RegExp | null; failOnConsoleError: undefined }>({
  expectedErrors: [null, { option: true }],
  failOnConsoleError: [async ({ page, expectedErrors }, use) => {
    const errors: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('pageerror', (error) => errors.push(error.message));

    await use(undefined);

    expect(errors.filter((error) => !expectedErrors?.test(error))).toEqual([]);
  }, { auto: true }],
});

export async function expectAccessible(page: ConstructorParameters<typeof AxeBuilder>[0]['page']): Promise<void> {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map(({ id, nodes }) => ({ id, nodes: nodes.map(({ html }) => html) }))).toEqual([]);
}

export { expect } from '@playwright/test';
