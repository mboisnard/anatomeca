import { ref, type Ref } from 'vue';
import { angleToSettle, engage, settle, turnBy, type Selection, type Selector } from '../../../core/selector.ts';

interface OpenSelection {
  /** Nothing for a machine that has no selector. */
  selection: Readonly<Ref<Selection | undefined>>;
  /** Leaves for another setting. Returns how far the drive has to turn until it is there, in radians. */
  choose: (setting: string) => number;
  /** The drive has turned by this much. */
  follow: (turn: number) => void;
  /** As if the machine had turned from 0 to this angle in one setting. */
  reset: (driveAngle: number, setting?: string) => void;
}

export function useSelection(selector: Selector | undefined): OpenSelection {
  const selection = ref(selector && settle(selector, 0));

  function choose(setting: string): number {
    if (!selector || !selection.value) return 0;
    selection.value = engage(selection.value, setting);
    return angleToSettle(selector, selection.value);
  }

  function follow(turn: number): void {
    if (selector && selection.value) selection.value = turnBy(selector, selection.value, turn);
  }

  function reset(driveAngle: number, setting?: string): void {
    selection.value = selector && settle(selector, driveAngle, setting);
  }

  return { selection, choose, follow, reset };
}
