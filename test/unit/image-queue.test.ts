import { expect, test } from 'vitest';
import { ImageQueue } from '../../src/viewer/image-queue.ts';

/** A graphics chip that finishes an image when the test says so. */
function fakeChip(): { gl: WebGL2RenderingContext; finishOne: () => void; lose: () => void } {
  const [SIGNALED, UNSIGNALED] = [1, 0];
  const sent: { status: number }[] = [];
  let lost = false;
  const gl = {
    SIGNALED,
    fenceSync: () => {
      const sync = { status: UNSIGNALED };
      sent.push(sync);
      return lost ? null : sync;
    },
    getSyncParameter: ({ status }: { status: number }) => status,
    isContextLost: () => lost,
    flush: () => undefined,
    deleteSync: () => undefined,
  };
  return {
    gl: gl as unknown as WebGL2RenderingContext,
    finishOne: () => {
      const next = sent.find(({ status }) => status === UNSIGNALED);
      if (next) next.status = SIGNALED;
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
