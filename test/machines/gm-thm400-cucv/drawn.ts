import { toRadians } from '../../../src/core/angle.ts';
import { settle } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import type { Gear } from '../../../src/machines/gm-thm400-cucv/gears.ts';
import { selector } from '../../../src/machines/gm-thm400-cucv/motion.ts';
import type { PartId } from '../../../src/machines/gm-thm400-cucv/parts.ts';
import { pose } from '../../../src/machines/gm-thm400-cucv/pose.ts';
import { shapes } from '../../../src/machines/gm-thm400-cucv/shapes/index.ts';
import type { Solid } from '../../../src/modelling/solid.ts';
import { Passages } from '../passages.ts';

export const passages = new Passages<PartId>({ pose, shapes });

export function inGear(gear: Gear, driveAngle = 0): MachineState {
  return { driveAngle, selection: settle(selector, driveAngle, gear) };
}

/** From one part to the other, in millimetres, up to 10. */
export function gapBetween(one: PartId, other: PartId, gear: Gear = 'neutral'): number {
  return passages.placed(one, inGear(gear)).minGap(passages.placed(other, inGear(gear)), 10);
}

/** How much two parts would run into each other if one turned around the shafts without the other, in degrees. */
export function clashWhenTurned(one: PartId, other: PartId, degrees: number): number {
  const turned = turnedX(passages.placed(one, inGear('neutral')), degrees);
  return turned.intersect(passages.placed(other, inGear('neutral'))).volume();
}

function turnedX(solid: Solid, degrees: number): Solid {
  const [cos, sin] = [Math.cos(toRadians(degrees)), Math.sin(toRadians(degrees))];
  return solid.transform([1, 0, 0, 0, 0, cos, sin, 0, 0, -sin, cos, 0, 0, 0, 0, 1]);
}
