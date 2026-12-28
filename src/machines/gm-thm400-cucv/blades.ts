import { toRadians } from '../../core/angle.ts';
import { facts } from './facts.ts';
import { along } from './section.ts';

/** The blades of a wheel of the converter turn around the shafts as they go along them. */
export interface Blading {
  count: number;
  /** Along the shafts, in millimetres. */
  from: number;
  to: number;
  /** How far a blade turns from one end to the other, in radians. */
  twist: number;
}

/**
 * No document gives their angles. The Army draws them like this on another converter: the turbine throws the oil
 * backwards, against the engine, and the stator turns it forwards again.
 */
export const bladings = {
  pump: { count: facts.pumpBlades.value, from: along(505), to: along(835), twist: toRadians(-16) },
  turbine: { count: facts.turbineBlades.value, from: along(120), to: along(482), twist: toRadians(-34) },
  stator: { count: facts.statorBlades.value, from: along(404), to: along(552), twist: toRadians(18) },
} as const satisfies Record<string, Blading>;

/** Where a blade is around the shafts, at this distance along them. The first one is at the top at its end. */
export function bladeAngle({ from, to, twist }: Blading, x: number): number {
  return (twist * (x - to)) / (to - from);
}
