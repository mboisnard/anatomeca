import { onBeforeUnmount, ref, watch, type Ref } from 'vue';

const TURN = 2 * Math.PI;
/** In turns per second: slow enough to follow a flame, fast enough to see the whole machine at work. */
const SPEEDS = { slowest: 0.02, fastest: 4 };

interface Drive {
  driveAngle: Ref<number>;
  running: Ref<boolean>;
  /** 0 for the slowest motion, 1 for the fastest. */
  speed: Ref<number>;
}

/** The angle of the machine, which moves by itself while it runs and stays where it is when it stops. */
export function useDrive(cycle: number): Drive {
  const driveAngle = ref(0);
  const running = ref(false);
  const speed = ref(0.5);
  let frame = 0;

  function advanceFrom(last: number): void {
    frame = requestAnimationFrame((now) => {
      const turns = ((now - last) / 1000) * turnsPerSecond(speed.value);
      driveAngle.value = (driveAngle.value + turns * TURN) % cycle;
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

  return { driveAngle, running, speed };
}

/** Each step of the slider multiplies the speed, since the eye compares speeds that way. */
export function turnsPerSecond(speed: number): number {
  return SPEEDS.slowest * (SPEEDS.fastest / SPEEDS.slowest) ** speed;
}
