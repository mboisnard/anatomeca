import { afterEach, expect, test, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import { turnsPerSecond, useDrive } from '../../src/ui/machine/stage/use-drive.ts';

test('the speed goes from one turn in 50 seconds to four turns per second', () => {
  expect(turnsPerSecond(0)).toBeCloseTo(1 / 50, 9);
  expect(turnsPerSecond(1)).toBeCloseTo(4, 9);
});

test('the same step of the slider always multiplies the speed by the same number', () => {
  const steps = [0, 0.25, 0.5, 0.75].map((speed) => turnsPerSecond(speed + 0.25) / turnsPerSecond(speed));

  for (const step of steps) expect(step).toBeCloseTo(steps[0] ?? NaN, 9);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('the machine never turns backwards, even when the first image is dated before the start', async () => {
  const images: ((now: number) => void)[] = [];
  vi.stubGlobal('performance', { now: () => 1000 });
  vi.stubGlobal('requestAnimationFrame', (draw: (now: number) => void) => images.push(draw));
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  const scope = effectScope();
  const drive = scope.run(() => useDrive(4 * Math.PI, ref(true)));

  drive?.play([0, Math.PI]);
  await nextTick();
  images.shift()?.(990);

  expect(drive?.driveAngle.value).toBe(0);
  scope.stop();
});
