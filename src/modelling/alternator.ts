import { finish } from './finish.ts';
import { boxBetween, cylinderX, hull, turnedX, union, type Solid } from './solid.ts';
import { groovedRim, V_PULLEY_RIM } from './v-belt.ts';

/**
 * An alternator of the common claw-pole design, driven by a V-belt. It is drawn on the main axis, with the middle of
 * its belt at x = 0.
 */

/** Along the axis: the walls of the housing, and the iron ring that carries the windings. */
const ALTERNATOR = { front: 74, ring: 96, ringEnd: 114, back: 166 };
/** The eye it hangs from: down from its own axis, and from one flat side to the other along it. */
export const ALTERNATOR_PIVOT = { y: -77, from: ALTERNATOR.front, to: ALTERNATOR.front + 10 };

/** The pulley, the fan, the shaft and the two claws that hold the winding between them. */
export function alternatorRotor(pulleyDiameter: number, beltWidth: number): Solid {
  const { front, ring } = ALTERNATOR;
  const pulley = turnedX([
    [8, -V_PULLEY_RIM],
    ...groovedRim(pulleyDiameter, beltWidth),
    [20, V_PULLEY_RIM],
    [20, 36],
    [8, 36],
  ]);
  const blades = around(12).map((angle) => (
    boxBetween([front - 15, 32, -1], [front - 5, 58, 1]).rotate([angle, 0, 0])));
  const fan = cylinderX(58, front - 17, front - 15);
  const claws = [
    claw(),
    claw().mirror([1, 0, 0]).rotate([30, 0, 0]),
  ].map((solid) => solid.translate([ring + 9, 0, 0]));
  return union(
    pulley,
    cylinderX(8, -12, front + 82),
    cylinderX(12, -13, -6),
    cylinderX(13, 34, front - 15),
    fan,
    ...blades,
    ...claws,
    cylinderX(30, ring - 5, ring + 23),
    cylinderX(14, front + 60, front + 65),
    cylinderX(14, front + 68, front + 73),
  );
}

/** A pole piece: a disc with six fingers that reach over the winding. */
function claw(): Solid {
  const fingers = around(6).map((angle) => hull(
    boxBetween([-24, 34, -8], [-16, 42, 8]),
    boxBetween([13, 38, -3.5], [14, 42, 3.5]),
  ).rotate([angle, 0, 0]));
  return union(cylinderX(36, -24, -16), ...fingers);
}

/** The housing in two halves around the iron ring, open at both ends to let the air through. */
export function alternatorHousing(): Solid {
  const { front, ring, ringEnd, back } = ALTERNATOR;
  const windows = around(8).flatMap((angle) => [front - 1, back - 4].map((from) => (
    boxBetween([from, 24, -7], [from + 5, 50, 7]).rotate([angle, 0, 0]))));
  const tieBolts = around(4).map((angle) => cylinderX(3, front - 2, back + 4, { y: 60 }).rotate([angle + 45, 0, 0]));
  const { y: pivot, from, to } = ALTERNATOR_PIVOT;
  // The eye stands out a little: it alone touches what holds it
  const ear = union(
    hull(cylinderX(9, from, to - 1, { y: pivot }), cylinderX(18, from, to - 1, { y: -44 })),
    cylinderX(9, from, to, { y: pivot }),
  );
  const topEar = hull(cylinderX(7, front, front + 8, { y: 70 }), cylinderX(14, front, front + 8, { y: 48 }));
  const inside = union(
    cylinderX(58, front + 3, ring),
    cylinderX(46, ring - 1, ringEnd + 1),
    cylinderX(56, ringEnd, back - 3),
  );
  return union(
    cylinderX(61, front, ring),
    finish('steel', cylinderX(62.5, ring, ringEnd)),
    cylinderX(59, ringEnd, back),
    ear,
    topEar,
  )
    .subtract(union(inside, ...windows))
    .add(finish('steel', union(...tieBolts)))
    .subtract(union(
      cylinderX(8.6, front - 5, back + 5),
      cylinderX(5, front - 5, front + 15, { y: pivot }),
      cylinderX(3.5, front - 5, front + 15, { y: 70 }),
    ));
}

function around(count: number): number[] {
  return Array.from({ length: count }, (_, i) => (i * 360) / count);
}
