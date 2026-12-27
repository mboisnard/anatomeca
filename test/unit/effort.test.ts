import { expect, test } from 'vitest';
import { Effort } from '../../src/viewer/pace/effort.ts';

function after(durations: readonly number[]): Effort {
  const effort = new Effort();
  for (const duration of durations) effort.record(duration);
  return effort;
}

test('a device that follows always gets full images, even after one slow image', () => {
  const effort = after(Array.from({ length: 60 }, (_, i) => (i % 10 === 0 ? 900 : 16)));

  expect(effort.struggling).toBe(false);
  expect(effort.unsure).toBe(false);
});

test('a phone that saves its battery at 30 images per second is not a slow device', () => {
  expect(after(Array.from({ length: 60 }, (_, i) => (i % 2 === 0 ? 33 : 36))).struggling).toBe(false);
});

test('one slow image leaves a doubt, which the next one lifts', () => {
  expect(after([2000]).unsure).toBe(true);
  expect(after([2000]).struggling).toBe(false);
  expect(after([2000, 16]).unsure).toBe(false);
  expect(after([2000, 1500]).struggling).toBe(true);
});

test('a device that is a little too slow is known after four images', () => {
  expect(after([90, 90, 90]).struggling).toBe(false);
  expect(after([90, 90, 90, 90]).struggling).toBe(true);
});

test('a device that struggled once keeps its lighter images', () => {
  expect(after([90, 90, 90, 90, 16, 16, 16]).struggling).toBe(true);
});
