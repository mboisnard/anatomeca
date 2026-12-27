import { onScopeDispose, ref, watch, type Ref } from 'vue';
import { engage, settle, turnBy, type Selection, type Selector } from '../../../core/selector.ts';
import type { Step } from '../../../core/story.ts';

const TURN = 2 * Math.PI;
/** How long a span lasts at the middle speed: long enough to read a line and look up. */
const SPAN_SECONDS = 5;
const MIDDLE_SPEED = 0.5;
/** In turns per second: slow enough to follow a flame, fast enough to see the whole machine at work. */
const SPEEDS = { slowest: 0.02, fastest: 4 };

export interface Drive {
  driveAngle: Ref<number>;
  running: Ref<boolean>;
  /** 0 for the slowest motion, 1 for the fastest. */
  speed: Ref<number>;
  /** What the visitor chose, for a machine that has a selector. */
  selection: Readonly<Ref<Selection | undefined>>;
  select: (setting: string) => void;
  /** Turns the machine to an angle by hand. */
  turnTo: (angle: number) => void;
  /** Puts the machine at an angle, whatever it did before. */
  place: (angle: number, setting?: string) => void;
  /** Moves as the step says, then stops. */
  play: (step: Pick<Step, 'span' | 'settings'>) => void;
  /** Lets the machine turn without end again. */
  release: () => void;
}

/**
 * The angle of the machine, which moves by itself while it runs and stays where it is when it stops. Off screen, it
 * waits: nothing is computed or drawn that nobody sees.
 */
export function useDrive(
  { cycle, selector }: { cycle: number; selector?: Selector | undefined },
  onScreen: Readonly<Ref<boolean>>,
): Drive {
  const driveAngle = ref(0);
  const running = ref(false);
  const speed = ref(MIDDLE_SPEED);
  const selection = ref(selector && settle(selector, 0));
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
      turnTo(driveAngle.value + turn);
      driveAngle.value %= cycle;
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

  function turnTo(angle: number): void {
    if (selector && selection.value) selection.value = turnBy(selector, selection.value, angle - driveAngle.value);
    driveAngle.value = angle;
  }

  /** The change takes place while the machine turns. At rest, there is nothing to see: it is done at once. */
  function select(setting: string): void {
    if (!selection.value) return;
    selection.value = running.value
      ? engage(selection.value, setting)
      : { ...selection.value, from: setting, to: setting, progress: 1 };
  }

  function place(angle: number, setting?: string): void {
    driveAngle.value = angle % cycle;
    selection.value = selector && settle(selector, driveAngle.value, setting);
  }

  function play({ span: [from, to], settings }: Pick<Step, 'span' | 'settings'>): void {
    place(from, settings?.[0]);
    left = to - from;
    // Each span lasts as long as the others, whatever its angle: a spark is over in a few degrees
    pace = left / (SPAN_SECONDS * turnsPerSecond(MIDDLE_SPEED) * TURN);
    running.value = true;
    if (settings && settings[0] !== settings[1]) select(settings[1]);
  }

  function release(): void {
    left = Infinity;
    pace = 1;
  }

  return { driveAngle, running, speed, selection, select, turnTo, place, play, release };
}

/** Each step of the slider multiplies the speed, since the eye compares speeds that way. */
export function turnsPerSecond(speed: number): number {
  return SPEEDS.slowest * (SPEEDS.fastest / SPEEDS.slowest) ** speed;
}
