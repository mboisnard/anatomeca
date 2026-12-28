import { toRadians } from '../../../core/angle.ts';
import type { Phase } from '../../../core/mechanisms/rotating-field.ts';
import { finish } from '../../../modelling/finish.ts';
import { cylinderX, hull, plateX, union, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { at, COIL_ENDS, endOf, firstSlots, ROPE, tierOf } from '../coils.ts';
import { facts } from '../facts.ts';
import { along } from '../section.ts';
import { slotCopper } from './stator.ts';

/** Where the cable of each phase leaves the coils, in degrees from the top. */
export const LEADS = [-41, -29.5, -17] as const;
const LEAD = 5;
const ASIDE = [2.6, 2.6, -1.6] as const;
/** The flat eyes that the cables of the inverter are bolted to. */
export const LUG = { x: -119, radius: 146, hole: 4.6 } as const;

/** From the coils to the box where the inverter is connected. */
function lead(phase: Phase): Solid {
  const angle = toRadians(LEADS[phase]);
  const [face] = along.stator;
  // Beside its own ropes, to pass clear of those of the next phase
  const radius = tierOf(phase) + ASIDE[phase];
  const wire = tube([
    at(face - 8, radius, angle),
    at(face - 22, radius, angle),
    at(LUG.x + 14, radius + 6, angle),
    at(LUG.x + 3, radius + 20, angle),
    at(LUG.x, 112, angle),
    at(LUG.x, 126, angle),
  ], { radius: LEAD, steps: 20, sides: 12 });
  const [near, far] = [LUG.x - 1.5, LUG.x + 1.5];
  const eye = hull(
    cylinderX(9, near, far, { y: LUG.radius }),
    plateX([[-6, 122], [6, 122], [6, 126], [-6, 126]], near, far),
  ).subtract(cylinderX(LUG.hole, near - 1, far + 1, { y: LUG.radius }));
  return union(finish('rubber', wire), finish('polished-steel', eye.rotate([LEADS[phase], 0, 0])));
}

/** Its eight coils, each from one slot to the sixth one after it. */
export function phaseCoils(phase: Phase): Solid {
  const slots = firstSlots(phase);
  const inSlots = slots.flatMap((slot) => [slot, slot + facts.coilSpan.value]).map(slotCopper);
  const ends = slots.flatMap((slot) => COIL_ENDS.flatMap((end) => ([0, 1] as const).map((level) => (
    tube(endOf(slot, end, level), { radius: ROPE, steps: 22, sides: 10 })))));
  return union(...inSlots, ...ends, lead(phase));
}

/** The cables that join the coils of each phase, in their sleeves, laced on the end of the winding. */
export function connectionRing(): Solid {
  const x = along.stator[0] - 27.4;
  const [from, to] = [LEADS[2] + 14, 360 + LEADS[0] - 14];
  const through = Array.from({ length: 25 }, (_, i) => at(x, 78, toRadians(from + (i / 24) * (to - from))));
  const lace = cylinderX(8, -0.7, 0.7).rotate([0, 90, 0]).translate([x, 78, 0]);
  const laces = Array.from({ length: 30 }, (_, i) => lace.rotate([from + 4 + (i / 29) * (to - from - 8), 0, 0]));
  return union(tube(through, { radius: 7.4, steps: 96, sides: 14 }), finish('gasket', union(...laces)));
}
