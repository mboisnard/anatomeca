import { onScopeDispose, ref, watch, type Ref } from 'vue';

const TURN = 2 * Math.PI;
/** How long a span lasts at the middle speed: long enough to read a line and look up. */
const SPAN_SECONDS = 5;
const MIDDLE_SPEED = 0.5;
/** In turns per second: slow enough to follow a flame, fast enough to see the whole machine at work. */
const SPEEDS = { slowest: 0.02, fastest: 4 };

interface Drive {
  driveAngle: Ref<number>;
  running: Ref<boolean>;
  /** 0 for the slowest motion, 1 for the fastest. */
  speed: Ref<number>;
  /** Moves from one angle to another, then stops. */
  play: (span: readonly [from: number, to: number]) => void;
  /** Lets the machine turn without end again. */
  release: () => void;
}

/**
 * The angle of the machine, which moves by itself while it runs and stays where it is when it stops. Off screen, it
 * waits: nothing is computed or drawn that nobody sees.
 */
export function useDrive(cycle: number, onScreen: Readonly<Ref<boolean>>): Drive {
  const driveAngle = ref(0);
  const running = ref(false);
  const speed = ref(MIDDLE_SPEED);
  /** What is left to turn, and how fast compared to a free run. */
  let left = Infinity;
  let pace = 1;
  let frame = 0;

  function advanceFrom(last: number): void {
    frame = requestAnimationFrame((now) => {
      // The browser can date the first image before the moment that asked for it
      const seconds = Math.max(0, now - last) / 1000;
      const turn = Math.min(left, seconds * turnsPerSecond(speed.value) * TURN * pace);
      left -= turn;
      driveAngle.value = (driveAngle.value + turn) % cycle;
      if (left > 0) advanceFrom(now);
      else running.value = false;
    });
  }

  watch(() => running.value && onScreen.value, (moves) => {
    if (moves) advanceFrom(performance.now());
    else cancelAnimationFrame(frame);
  });
  onScopeDispose(() => {
    running.value = false;
    cancelAnimationFrame(frame);
  });

  function play([from, to]: readonly [from: number, to: number]): void {
    driveAngle.value = from % cycle;
    left = to - from;
    // Each span lasts as long as the others, whatever its angle: a spark is over in a few degrees
    pace = left / (SPAN_SECONDS * turnsPerSecond(MIDDLE_SPEED) * TURN);
    running.value = true;
  }

  function release(): void {
    left = Infinity;
    pace = 1;
  }

  return { driveAngle, running, speed, play, release };
}

/** Each step of the slider multiplies the speed, since the eye compares speeds that way. */
export function turnsPerSecond(speed: number): number {
  return SPEEDS.slowest * (SPEEDS.fastest / SPEEDS.slowest) ** speed;
}
