import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import type { Vector } from '../../core/vector.ts';
import { bankMiddle, bankOf, camshaftHeight, cylinderPosition, headFace, onBank, type Bank } from './layout.ts';

/**
 * In the middle of each cylinder, the spark plug and the injector stand side by side (p. 81 of the course). The plug
 * leans to the exhaust, the injector a little to the inlet: both end in the middle of the roof. Upright on their bank.
 */
interface Well {
  up: number;
  out: number;
  /** Towards the outside of the engine, in degrees. */
  lean: number;
  radius: number;
}
export const PLUG: Well = { out: -9, up: headFace + 9, lean: -8, radius: 10 };
export const INJECTOR: Well = { out: 5.5, up: headFace + 10, lean: 5, radius: 10.4 };

/** A point along a well, from its foot. */
export function alongWell({ out, up, lean }: Well, x: number, distance: number): Vector {
  const angle = toRadians(lean);
  return [x, up + distance * Math.cos(angle), out + distance * Math.sin(angle)];
}

/** Up to where the injectors lean on their rail, along them from their tip. */
export const RAIL = { distance: 184, radius: 11 };
const [, RAIL_UP, RAIL_OUT] = alongWell(INJECTOR, 0, RAIL.distance);
/** The cover is lower along the rail, whose cups go down on the injectors. */
export const RAIL_BED = { from: 4, to: 34, floor: camshaftHeight + 21 };
/** The axis of a rail, on an upright bank. */
export const railAxis = [RAIL_UP, RAIL_OUT] as const;

export function inWell(well: Well, cylinder: number): Placement {
  return onBank(bankOf(cylinder), [cylinderPosition(cylinder), well.up, well.out], toRadians(well.lean));
}

export function railPlacement(bank: Bank): Placement {
  return onBank(bank, [bankMiddle(bank), ...railAxis], toRadians(INJECTOR.lean));
}

/** The fuel pump stands on a tower of the cover, above its cam. */
export const PUMP_SEAT = camshaftHeight + 66;
