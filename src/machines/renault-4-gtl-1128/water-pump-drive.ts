import { beltPath, type Pulley, type Vector2 } from '../../core/mechanisms/belt.ts';
import { facts } from './facts.ts';
import { CAMSHAFT } from './layout.ts';

/** The camshaft turns the water pump. Seen from the chain, z to the right, like every plane across the crankshaft. */
export const waterPump: Vector2 = [facts.waterPumpOffset.value, facts.waterPumpHeight.value];
/** The roller that tightens the belt, inside its loop. Its place is read on the same photo as the pulleys. */
const TENSIONER = { across: -125, up: 84 };
export const beltTensioner: Vector2 = [CAMSHAFT[0] + TENSIONER.across, CAMSHAFT[1] + TENSIONER.up];

export const beltRadius = {
  camshaft: facts.camshaftPulleyDiameter.value / 2,
  waterPump: facts.waterPumpPulleyDiameter.value / 2,
  tensioner: facts.beltTensionerDiameter.value / 2,
};
const pulleys: Pulley[] = [
  { center: CAMSHAFT, radius: beltRadius.camshaft },
  { center: beltTensioner, radius: beltRadius.tensioner },
  { center: waterPump, radius: beltRadius.waterPump },
];
export const waterPumpBelt = beltPath(pulleys);
/** Between its two sides. Its pieces are about as long. */
export const BELT_WIDTH = 10;
export const BELT_PIECES = Math.round(waterPumpBelt.length / BELT_WIDTH);
