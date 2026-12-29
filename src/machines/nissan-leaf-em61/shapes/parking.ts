import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  coneZ,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { along, middleOf } from '../section.ts';

const [FROM, TO] = along.parkingWheel;
const MIDDLE = middleOf(along.parkingWheel);

/**
 * The parking lock, read on the photo of slide 23. The pawl lies under the wheel of the motor pinion. A small electric
 * motor turns a shaft, whose lever pulls a rod: the cone on that rod lifts the pawl into the teeth.
 */
export const PARKING = {
  pivot: { y: -34, z: 43, radius: 5, boss: 9.5, from: FROM },
  /** Upright. Its motor stands on the case at the height of the seat. */
  shaft: { x: MIDDLE, z: 62, radius: 5.5, seat: 86 },
  /** On the wall of the case, under the pawl: it holds the guide of the cone. */
  block: { low: [-92, -50], high: [-74, -14] },
} as const;
const ROD = { y: -69, end: -34 } as const;

/** Lifted, it holds the wheel. It is drawn down, as when the car drives. */
export function parkingPawl(): Solid {
  const { pivot } = PARKING;
  const [from, to] = [FROM + 0.6, TO - 0.6];
  const arm = hull(round(pivot.y, pivot.z, 9.5), round(-54, 14, 6.5));
  const tip = hull(round(-54, 14, 6.5), round(-54, -26, 6.5));
  const tooth = hull(round(-52, -20, 4), round(-52, -8, 4), round(-44.5, -13, 1.6), round(-44.5, -16, 1.6));
  return union(arm, tip, tooth).subtract(round(pivot.y, pivot.z, pivot.radius + 0.05));

  function round(y: number, z: number, radius: number): Solid {
    return cylinderX(radius, from, to, { y, z });
  }
}

/** What the pawl turns on, and the guide that the cone leans on: both are fixed to the case. */
export function parkingGuide(): Solid {
  const { pivot, block } = PARKING;
  const pin = union(
    cylinderX(pivot.radius, 155, TO + 1, pivot),
    cylinderX(8, TO, TO + 3, pivot),
  );
  const [bottom] = block.low;
  const plate = boxBetween([FROM, bottom, -48], [FROM + 4, -79, -16]);
  const shelf = boxBetween([FROM + 3, -84, -48], [TO - 1, -77.25, -16]);
  const heads = [-40, -24].map((z) => finish('steel', hexagonX(7, FROM + 3.5, FROM + 8).translate([0, -88, z])));
  return union(pin, plate, shelf, ...heads);
}

/** Its spring lets the pawl wait in front of a tooth until the wheel turns a little. */
export function parkingRod(): Solid {
  const { shaft } = PARKING;
  const rod = cylinderZ(2, ROD.end - 6, shaft.z - 14, { x: MIDDLE, y: ROD.y });
  // Its thin end waits under the pawl: pushed on, the thick one lifts it
  const cone = union(
    cylinderZ(4.5, ROD.end - 8, ROD.end + 4),
    coneZ([4.5, 8.2], ROD.end + 4, ROD.end + 9),
    cylinderZ(8.2, ROD.end + 9, ROD.end + 16),
  )
    .translate([MIDDLE, ROD.y, 0]);
  const turns = 7;
  const spring = tube(Array.from({ length: turns * 12 + 1 }, (_, i) => {
    const angle = (i / 12) * 2 * Math.PI;
    return [MIDDLE + 4 * Math.cos(angle), ROD.y + 4 * Math.sin(angle), ROD.end + 17 + (i / (turns * 12)) * 38] as const;
  }), { radius: 0.8, steps: turns * 14, sides: 6 });
  const collar = cylinderZ(5, ROD.end + 55, ROD.end + 58).translate([MIDDLE, ROD.y, 0]);
  return union(rod, cone, spring, collar);
}

/** The small motor stands on the case. Its shaft goes down past the gears to the lever of the rod. */
export function parkingActuator(): Solid {
  const { x, z, radius, seat } = PARKING.shaft;
  const axis = { x, z };
  const shaft = finish('steel', union(
    cylinderY(radius, ROD.y - 8, seat + 2, axis),
    cylinderY(9, ROD.y - 6, ROD.y + 6, axis),
    boxBetween([x - 4, ROD.y - 5, z - 14], [x + 4, ROD.y + 5, z]),
  ));
  const body = union(
    cylinderY(12, seat, seat + 12, axis),
    cylinderY(20, seat, seat + 4, axis),
    cylinderY(25, seat + 10, seat + 34, axis),
    cylinderY(20, seat + 33, seat + 40, axis),
    boxBetween([x + 16, seat + 14, z - 9], [x + 40, seat + 30, z + 9]),
  );
  return union(body, shaft);
}
