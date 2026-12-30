import { tightenBelt, type Pulley } from '../../core/mechanisms/belt.ts';
import { facts } from './facts.ts';

/** The belt turns the generator, and the fan on the other end of its shaft. Seen from the pulleys, z to the right. */
const generatorRadius = facts.generatorPulleyDiameter.value / 2;
export const crankPulleyDiameter = facts.generatorPulleyDiameter.value * facts.fanRatio.value;

function pulleysAt(height: number): Pulley[] {
  return [
    { center: [0, 0], radius: crankPulleyDiameter / 2 },
    { center: [facts.generatorOffset.value, height], radius: generatorRadius },
  ];
}

/** The generator stands at the height that its belt gives. */
const taut = tightenBelt({ pulleysAt, length: facts.beltLength.value, slack: 150, tight: 350 });
export const fanBelt = taut.belt;
export const fanAxis = { y: taut.offset, z: facts.generatorOffset.value };
/** The belt has no teeth: it is cut into pieces about as long as it is wide. */
export const BELT_WIDTH = facts.beltWidth.value;
