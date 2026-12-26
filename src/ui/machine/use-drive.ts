import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

const TURN = 2 * Math.PI;
/** Slow enough for the eye to follow one part. */
const TURNS_PER_SECOND = 0.4;

interface Drive {
  driveAngle: Ref<number>;
  running: Ref<boolean>;
}

/** The angle of the machine, which moves by itself while it runs and stays where it is when it stops. */
export function useDrive(cycle: number): Drive {
  const driveAngle = ref(0);
  const running = ref(false);
  let frame = 0;

  function advanceFrom(last: number): void {
    frame = requestAnimationFrame((now) => {
      driveAngle.value = (driveAngle.value + ((now - last) / 1000) * TURNS_PER_SECOND * TURN) % cycle;
      advanceFrom(now);
    });
  }

  watch(running, (runs) => {
    if (runs) advanceFrom(performance.now());
    else cancelAnimationFrame(frame);
  });
  onBeforeUnmount(() => {
    running.value = false;
    cancelAnimationFrame(frame);
  });

  return { driveAngle, running };
}
