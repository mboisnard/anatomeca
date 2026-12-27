import { facts } from './facts.ts';

/** The order of the lever, reverse last. */
export const GEARS = ['neutral', 'first', 'second', 'third', 'fourth', 'fifth', 'reverse'] as const;
export type Gear = (typeof GEARS)[number];

export function isGear(setting: string): setting is Gear {
  return GEARS.some((gear) => gear === setting);
}

/** Two wheels in mesh turn in opposite directions. In reverse, a third one stands between them. */
const TURNS: Readonly<Record<Gear, number>> = {
  neutral: 0,
  first: -facts.firstPrimaryTeeth.value / facts.firstSecondaryTeeth.value,
  second: -facts.secondPrimaryTeeth.value / facts.secondSecondaryTeeth.value,
  third: -facts.thirdPrimaryTeeth.value / facts.thirdSecondaryTeeth.value,
  fourth: -facts.fourthPrimaryTeeth.value / facts.fourthSecondaryTeeth.value,
  fifth: -facts.fifthPrimaryTeeth.value / facts.fifthSecondaryTeeth.value,
  reverse: facts.reversePrimaryTeeth.value / facts.reverseSecondaryTeeth.value,
};

/** Turns of the secondary shaft for one turn of the primary shaft. */
export function turnsIn(gear: Gear): number {
  return TURNS[gear];
}
