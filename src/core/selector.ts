/** On its way from one setting to another, as when a gear engages. Both are the same when nothing changes. */
export interface Passage {
  from: string;
  to: string;
  /** From 0 to 1. */
  progress: number;
}

export interface Selection extends Passage {
  /**
   * How far each follower has turned, in radians, by its name. It adds up what each setting gave, so that nothing jumps
   * from one to the next: computed from the drive angle alone, it would.
   */
  angles: Readonly<Record<string, number>>;
}

/** What the visitor chooses besides the angle, such as the gear of a gearbox. */
export interface Selector {
  /** In the order of the control. The machine opens on the first one. */
  settings: readonly [string, ...string[]];
  /** How far the drive turns while a setting gives way to the next, in radians. */
  passageAngle: number;
  /**
   * The followers: what does not keep the same ratio to the drive in every setting, such as the output of a gearbox.
   * Turns of each one, by its name, for one turn of the drive. The names are the same in every setting.
   */
  ratiosAt: (passage: Passage) => Readonly<Record<string, number>>;
}

/** As if the machine had come from 0 with this setting. */
export function settle(selector: Selector, driveAngle: number, setting = selector.settings[0]): Selection {
  const passage = { from: setting, to: setting, progress: 1 };
  return { ...passage, angles: addTurn({}, selector.ratiosAt(passage), driveAngle) };
}

/** Leaves for another setting. The machine gets there as its drive turns. */
export function engage({ to, angles }: Selection, setting: string): Selection {
  return { from: to, to: setting, progress: 0, angles };
}

/** After the drive has turned by this much, backwards when negative. */
export function turnBy(selector: Selector, { angles, ...before }: Selection, turn: number): Selection {
  const progress = Math.min(1, before.progress + Math.abs(turn) / selector.passageAngle);
  const passage = { ...before, progress };
  return { ...passage, angles: addTurn(angles, selector.ratiosAt(passage), turn) };
}

function addTurn(angles: Selection['angles'], ratios: Readonly<Record<string, number>>, turn: number): Selection['angles'] {
  return Object.fromEntries(Object.entries(ratios).map(([name, ratio]) => [name, (angles[name] ?? 0) + turn * ratio]));
}
