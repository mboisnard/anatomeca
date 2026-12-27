/** On its way from one setting to another, as when a gear engages. Both are the same when nothing changes. */
export interface Selection {
  from: string;
  to: string;
  /** From 0 to 1. */
  progress: number;
  /** Chosen on the way: it waits for the end, so that no part has to jump. */
  next?: string | undefined;
  /** How far each follower has turned, in radians, by its name. */
  angles: Angles;
}

/**
 * The followers of a machine: what does not keep the same ratio to the drive in every setting, such as the output of
 * a gearbox. They remember where the settings before left them: computed from the drive angle alone, they would jump.
 */
type Angles = Readonly<Record<string, number>>;

/** What the visitor chooses besides the angle, such as the gear of a gearbox. */
export interface Selector {
  /** In the order of the control. The machine opens on the first one. */
  settings: readonly [string, ...string[]];
  /** How far the drive turns while a setting gives way to the next, in radians. */
  passageAngle: number;
  /** As if the machine had turned from 0 in this setting. */
  anglesIn: (setting: string, driveAngle: number) => Angles;
  /**
   * Once the drive has turned a little more, backwards when negative.
   * @param before with the progress before that turn
   * @param progress after it
   */
  anglesAfter: (turn: number, before: Selection, progress: number) => Angles;
}

/** What is left of a passage once the computer has rounded its many small turns, in radians. */
const NOTHING = 1e-9;

export function settle({ settings, anglesIn }: Selector, driveAngle: number, setting = settings[0]): Selection {
  return { from: setting, to: setting, progress: 1, angles: anglesIn(setting, driveAngle) };
}

/** Leaves for another setting, at once or after the passage that is under way. The drive then has to turn. */
export function engage({ next: _, ...selection }: Selection, setting: string): Selection {
  if (setting === selection.to) return selection;
  if (selection.progress < 1) return { ...selection, next: setting };
  return { ...selection, from: selection.to, to: setting, progress: 0 };
}

/** How far the drive has to turn until nothing changes any more, in radians. */
export function angleToSettle({ passageAngle }: Selector, { progress, next }: Selection): number {
  return passageAngle * (1 - progress + (next === undefined ? 0 : 1));
}

export function turnBy(selector: Selector, selection: Selection, turn: number): Selection {
  const { passageAngle, anglesAfter } = selector;
  const { to, progress, next } = selection;
  if (progress === 1) return { ...selection, angles: anglesAfter(turn, selection, 1) };

  const left = (1 - progress) * passageAngle;
  if (Math.abs(turn) < left - NOTHING) {
    const reached = progress + Math.abs(turn) / passageAngle;
    return { ...selection, progress: reached, angles: anglesAfter(turn, selection, reached) };
  }
  const last = Math.sign(turn) * left;
  const arrived = { from: to, to, progress: 1, angles: anglesAfter(last, selection, 1) };
  return turnBy(selector, next === undefined ? arrived : engage(arrived, next), turn - last);
}
