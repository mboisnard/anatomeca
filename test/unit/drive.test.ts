import { afterEach, expect, test, vi } from 'vitest';
import { effectScope, nextTick, ref } from 'vue';
import type { Selector } from '../../src/core/selector.ts';
import { turnsPerSecond, useDrive, type Drive } from '../../src/ui/machine/stage/use-drive.ts';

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

/** Runs the drive without a browser. Each call to `image` draws one, dated in milliseconds. */
function driveBy(
  machine: Parameters<typeof useDrive>[0],
): { drive: Drive; image: (now: number) => void; stop: () => void } {
  const images: ((now: number) => void)[] = [];
  vi.stubGlobal('performance', { now: () => 1000 });
  vi.stubGlobal('requestAnimationFrame', (draw: (now: number) => void) => images.push(draw));
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  const scope = effectScope();
  const drive = scope.run(() => useDrive(machine, ref(true)));
  if (!drive) throw new Error('The scope is already over');
  return {
    drive,
    image: (now) => images.shift()?.(now),
    stop: () => {
      scope.stop();
    },
  };
}

test('the machine never turns backwards, even when the first image is dated before the start', async () => {
  const { drive, image, stop } = driveBy({ cycle: 4 * Math.PI });

  drive.play({ span: [0, Math.PI] });
  await nextTick();
  image(990);

  expect(drive.driveAngle.value).toBe(0);
  stop();
});

/** The driven side turns once for two turns of the drive, or not at all. */
const selector: Selector = {
  settings: ['off', 'on'],
  passageAngle: Math.PI,
  ratiosAt: ({ to, progress }) => ({ driven: (to === 'on' ? progress : 1 - progress) / 2 }),
};

test('at rest, a new setting is there at once and moves nothing', () => {
  const { drive, stop } = driveBy({ cycle: 4 * Math.PI, selector });
  drive.place(Math.PI, 'on');

  drive.select('off');
  drive.turnTo(2 * Math.PI);

  expect(drive.selection.value).toEqual({ from: 'off', to: 'off', progress: 1, angles: { driven: Math.PI / 2 } });
  stop();
});

test('a step goes from one setting to the next while the machine turns', async () => {
  const { drive, image, stop } = driveBy({ cycle: 4 * Math.PI, selector });

  drive.play({ span: [0, Math.PI], settings: ['off', 'on'] });
  await nextTick();
  image(3500);
  expect(drive.selection.value).toMatchObject({ from: 'off', to: 'on' });
  expect(drive.selection.value?.progress).toBeCloseTo(0.5, 9);
  image(6000);

  expect(drive.selection.value).toMatchObject({ from: 'off', to: 'on', progress: 1 });
  expect(drive.running.value).toBe(false);
  stop();
});
