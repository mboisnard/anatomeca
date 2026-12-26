import { expect, test } from 'vitest';
import { Effort } from '../../src/viewer/effort.ts';

/** Draws images one after the other, and says which ones were lightened. */
function draw(effort: Effort, waits: readonly number[]): boolean[] {
  let now = 0;
  return waits.map((wait) => {
    now += wait;
    return effort.lighten(now);
  });
}

test('a device that follows always gets full images, even after one slow image', () => {
  const waits = Array.from({ length: 60 }, (_, i) => (i % 10 === 0 ? 120 : 16));

  expect(draw(new Effort(), waits)).not.toContain(true);
});

test('a device that struggles gets lighter images, and keeps them', () => {
  const effort = new Effort();
  const slow = draw(effort, Array.from({ length: 12 }, () => 90));

  expect(slow[2]).toBe(false);
  expect(slow.at(-1)).toBe(true);
});

test('a visitor who moves a slider now and then is not a slow device', () => {
  expect(draw(new Effort(), Array.from({ length: 30 }, () => 900))).not.toContain(true);
});
