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
  anglesIn: (setting, driveAngle) => ({ driven: setting === 'on' ? driveAngle / 2 : 0 }),
  anglesAfter: (turn, { from, to, angles: { driven = NaN } }) => ({
    driven: driven + (turn * [from, to].filter((setting) => setting === 'on').length) / 4,
  }),
};

test('at rest, the machine turns until the new setting is there, then stops again', async () => {
  const { drive, image, stop } = driveBy({ cycle: 4 * Math.PI, selector });
  drive.place(Math.PI, 'on');

  drive.select('off', false);
  await nextTick();
  image(3500);
  expect(drive.selection.value).toMatchObject({ from: 'on', to: 'off' });
  drive.select('on', false);
  image(6000);
  expect(drive.running.value).toBe(true);
  image(11_000);

  expect(drive.running.value).toBe(false);
  expect(drive.selection.value).toMatchObject({ from: 'on', to: 'on', progress: 1 });
  expect(drive.driveAngle.value).toBeCloseTo(3 * Math.PI, 9);
  expect(drive.selection.value?.angles.driven).toBeCloseTo(Math.PI, 9);
  stop();
});

test('a visitor who wants no motion gets the new setting at once', () => {
  const { drive, stop } = driveBy({ cycle: 4 * Math.PI, selector });

  drive.select('on', true);

  expect(drive.running.value).toBe(false);
  expect(drive.selection.value).toMatchObject({ from: 'on', to: 'on', progress: 1 });
  expect(drive.driveAngle.value).toBeCloseTo(Math.PI, 9);
  stop();
});

test('a machine stopped by hand on its way to a setting runs without end again', async () => {
  const { drive, image, stop } = driveBy({ cycle: 4 * Math.PI, selector });
  drive.select('on', false);
  await nextTick();
  drive.running.value = false;
  await nextTick();
  image(1000);

  drive.running.value = true;
  await nextTick();
  image(60_000);

  expect(drive.running.value).toBe(true);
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

  expect(drive.selection.value).toMatchObject({ from: 'on', to: 'on', progress: 1 });
  expect(drive.running.value).toBe(false);
  stop();
});
