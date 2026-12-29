import { finish } from '../../../modelling/finish.ts';
import { cylinderX, hull, union, type Solid } from '../../../modelling/solid.ts';
import { along } from '../section.ts';
import { LEADS, LUG } from './windings.ts';

/** Where it goes through the wall of the box: a flat opening above the housing, before the box is turned aside. */
export const CABLE = { away: LUG.radius + 3, aside: 20, mouth: 11, length: 150 } as const;

/** From the box of the three phases towards the inverter, which is not drawn: it stops on the way. */
export function powerCable(): Solid {
  const [wall] = along.housing;
  const y = CABLE.away + 2;
  const neck = cableSpan(CABLE.mouth - 0.05, wall - 6, wall + 1);
  const clamp = finish('aluminium', cableSpan(15, wall, wall + 9));
  const boot = hull(cableSpan(14, wall + 9, wall + 52), cylinderX(17, wall + 84, wall + 90, { y }));
  const sleeve = cylinderX(15.5, wall + 88, wall + CABLE.length, { y });
  return union(neck, clamp, boot, sleeve).rotate([LEADS[1], 0, 0]);
}

/** A flat length of it, as wide as the three phases side by side. */
export function cableSpan(radius: number, from: number, to: number): Solid {
  return hull(...[-1, 1].map((side) => cylinderX(radius, from, to, { y: CABLE.away, z: side * CABLE.aside })));
}
