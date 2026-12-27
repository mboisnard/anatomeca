import { expect, test } from 'vitest';
import { ImageQueue, type Chip } from '../../src/viewer/pace/image-queue.ts';

/** A graphics chip that finishes an image when the test says so. */
function fakeChip(): { gl: Chip; finishOne: () => void; lose: () => void } {
  const SIGNALED = 0x9119;
  const UNSIGNALED = 0x9118;
  const statuses = new Map<WebGLSync, number>();
  let lost = false;
  return {
    gl: {
      SIGNALED,
      SYNC_GPU_COMMANDS_COMPLETE: 0x9117,
      SYNC_STATUS: 0x9114,
      fenceSync: () => {
        const sync = {};
        statuses.set(sync, UNSIGNALED);
        return lost ? null : sync;
      },
      getSyncParameter: (sync) => statuses.get(sync),
      isContextLost: () => lost,
      flush: () => undefined,
      deleteSync: () => undefined,
    },
    finishOne: () => {
      const next = [...statuses].find(([, status]) => status === UNSIGNALED);
      if (next) statuses.set(next[0], SIGNALED);
    },
    lose: () => {
      lost = true;
    },
  };
}

test('an image waits until the chip has finished it, and its duration is known', () => {
  const { gl, finishOne } = fakeChip();
  const queue = new ImageQueue(gl);
  queue.add(0);
  queue.add(20);

  expect(queue.collect(40)).toEqual([]);
  finishOne();
  expect(queue.collect(700)).toEqual([700]);
  expect(queue).toHaveLength(1);
});

test('nothing waits for a chip that the browser has taken away', () => {
  const { gl, lose } = fakeChip();
  const queue = new ImageQueue(gl);
  queue.add(0);
  lose();
  queue.collect(10);
  queue.add(20);

  expect(queue).toHaveLength(0);
});
