import { flatTappet, pushrod } from '../../../modelling/pushrod-gear.ts';
import { cylinderY, turnedY, union, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { linkageOf } from '../layout.ts';
import { ROCKER_BOX } from '../stations.ts';

/** From a lobe to its rocker: the tappet in the crankcase, then the rod inside its tube. */
const { foot, head } = linkageOf('inlet');
const CLOSED = facts.camBaseRadius.value;
const LEAN = Math.atan2(head[1] - foot[1], head[0] - foot[0]);
export const ROD = { length: Math.hypot(head[0] - foot[0], head[1] - foot[1]), radius: 4.5, bore: 1.6 };

/** The manual of 1944 gives a length of 63.5 mm and a diameter of 15.9 mm. */
export const TAPPET = { radius: 9.5, foot: { radius: 14, height: 3 }, length: 58, guide: { from: 32, to: 86 } };

/** Along the rod, from its lower end: from the crankcase to the floor of the rocker box. */
const TUBE = { from: 42, to: ROCKER_BOX.bottom - foot[0] - 0.6, radius: 11, ends: 13, wall: 1 };

export function tappet(): Solid {
  return flatTappet({
    foot: TAPPET.foot,
    radius: TAPPET.radius,
    height: TAPPET.length,
    seat: foot[0] - CLOSED,
    ballRadius: ROD.radius,
  });
}

export function valvePushrod(): Solid {
  return pushrod({ length: ROD.length, radius: ROD.radius - 0.6, ballRadius: ROD.radius, boreRadius: ROD.bore });
}

/** Folded at both ends, so that it presses its joints. The oil comes back to the crankcase inside it. */
export function pushrodTube(): Solid {
  const { from, to, radius, ends, wall } = TUBE;
  const folds = [from + 9, from + 14, from + 19, to - 24, to - 19, to - 14];
  const outside = union(
    cylinderY(radius, from, to),
    ...[[from, from + 6], [to - 9, to]].map(([start = 0, end = 0]) => cylinderY(ends, start, end)),
    ...folds.map((fold) => turnedY([[radius - 1, fold], [ends - 0.6, fold + 2], [radius - 1, fold + 4]])),
  );
  return outside.subtract(cylinderY(radius - wall, from - 1, to + 1));
}

/** The hole that holds one end of a tube, seen on the right side of the engine and at x = 0. */
export function tubeHole(): Solid {
  return alongTheRod(union(
    cylinderY(TUBE.ends + 0.15, TUBE.from, TUBE.from + 40),
    cylinderY(TUBE.radius - 1, 28, TUBE.from + 1),
  ));
}

export function tubeHoleInTheHead(): Solid {
  return alongTheRod(cylinderY(TUBE.ends + 0.15, TUBE.to - 45, TUBE.to + 20));
}

function alongTheRod(upright: Solid): Solid {
  return upright.rotate([90 - (LEAN * 180) / Math.PI, 0, 0]).translate([0, foot[1], foot[0]]);
}
