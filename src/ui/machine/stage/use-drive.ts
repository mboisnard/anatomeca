import { onScopeDispose, ref, watch, type Ref } from 'vue';
import type { Selection, Selector } from '../../../core/selector.ts';
import type { Step } from '../../../core/story.ts';
import { useSelection } from './use-selection.ts';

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
  /**
   * The setting changes while the machine turns. At rest, the machine turns as far as that takes, then stops again.
   * @param still for a visitor who wants no motion: the change is over at once
   */
  select: (setting: string, still: boolean) => void;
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
  const { selection, choose, follow, reset } = useSelection(selector);
  /** What is left to turn, and how fast compared to a free run. */
  let left = Infinity;
  let pace = 1;

  onEachImage(() => running.value && onScreen.value, (seconds) => {
    const turn = Math.min(left, seconds * turnsPerSecond(speed.value) * TURN * pace);
    left -= turn;
    turnTo(driveAngle.value + turn);
    driveAngle.value %= cycle;
    if (left <= 0) running.value = false;
  });
  // Stopped by hand on its way: it then runs without end again
  watch(running, (runs) => {
    if (!runs) release();
  });

  function turnTo(angle: number): void {
    follow(angle - driveAngle.value);
    driveAngle.value = angle;
  }

  function select(setting: string, still: boolean): void {
    const needed = choose(setting);
    if (running.value) {
      // It was about to stop by itself: not before this change is over
      if (left < Infinity) left = needed;
    } else if (still) {
      turnTo(driveAngle.value + needed);
      driveAngle.value %= cycle;
    } else runFor(needed);
  }

  function place(angle: number, setting?: string): void {
    driveAngle.value = angle % cycle;
    reset(driveAngle.value, setting);
  }

  function play({ span: [from, to], settings }: Pick<Step, 'span' | 'settings'>): void {
    place(from, settings?.[0]);
    if (settings) choose(settings[1]);
    runFor(to - from);
  }

  /** Each span lasts as long as the others, whatever its angle: a spark is over in a few degrees. */
  function runFor(angle: number): void {
    left = angle;
    pace = left / (SPAN_SECONDS * turnsPerSecond(MIDDLE_SPEED) * TURN);
    running.value = true;
  }

  function release(): void {
    left = Infinity;
    pace = 1;
  }

  return { driveAngle, running, speed, selection, select, turnTo, place, play, release };
}

/** Calls back at each image for as long as it is wanted, with the seconds since the one before. */
function onEachImage(wanted: () => boolean, advance: (seconds: number) => void): void {
  let frame = 0;

  function goOnFrom(last: number): void {
    frame = requestAnimationFrame((now) => {
      // The browser can date the first image before the moment that asked for it
      advance(Math.max(0, now - last) / 1000);
      if (wanted()) goOnFrom(now);
    });
  }

  watch(wanted, (starts) => {
    if (starts) goOnFrom(performance.now());
    else cancelAnimationFrame(frame);
  });
  onScopeDispose(() => {
    cancelAnimationFrame(frame);
  });
}

/** Each step of the slider multiplies the speed, since the eye compares speeds that way. */
export function turnsPerSecond(speed: number): number {
  return SPEEDS.slowest * (SPEEDS.fastest / SPEEDS.slowest) ** speed;
}
