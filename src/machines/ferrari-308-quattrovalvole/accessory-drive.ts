import { beltPath } from '../../core/mechanisms/belt.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';

/** What the V-belt drives, in front of the timing belts: the coolant pump, between the banks, and the alternator. */
export const vBeltPlane = -facts.vBeltPlane.value;
export const coolantPump: Vector = [vBeltPlane, facts.coolantPumpHeight.value, 0];
export const alternator: Vector = [vBeltPlane, -facts.alternatorDrop.value, facts.alternatorOffset.value];

/** Seen from the belts, z to the right. The crankshaft turns clockwise, and pulls the belt down from the alternator. */
export const vBelt = beltPath([
  { center: [0, 0], radius: facts.crankshaftPulleyDiameter.value / 2 },
  { center: [coolantPump[2], coolantPump[1]], radius: facts.coolantPumpPulleyDiameter.value / 2 },
  { center: [alternator[2], alternator[1]], radius: facts.alternatorPulleyDiameter.value / 2 },
]);
