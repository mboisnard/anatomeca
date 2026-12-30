import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderY, cylinderZ, hull, turnedY, union, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { CYLINDERS } from '../layout.ts';
import { intakePipe, intakeStub } from '../passages.ts';
import { CARBURETTOR, FUEL_PUMP, INTAKE } from '../stations.ts';
import { INLET_STUD } from './head.ts';

/** From the fuel pump to the head: what the engine breathes. */
const SIDES = [-1, 1] as const;

/** Between the distributor and the stand of the generator. Only its outside is known. */
export function fuelPump(): Solid {
  const { x, z, foot } = FUEL_PUMP;
  const flange = hull(...[-22, 10].map((aside) => cylinderY(9, foot + 0.02, foot + 6, { x, z: z + aside })));
  const neck = hull(
    cylinderY(13, foot, foot + 8, { x, z: z - 6 }),
    cylinderY(17, foot + 34, foot + 36, { x, z: z - 6 }),
  );
  const bowl = turnedY([
    [0, 34],
    [17, 34],
    [31, 46],
    [34, 46],
    [34, 57],
    [27, 58],
    [25, 80],
    [19, 84],
    [0, 84],
  ]).translate([x, foot, z - 6]);
  const screws = Array.from({ length: 6 }, (_, i) => (
    hexNut(4.5).translate([30, foot + 57, 0]).rotate([0, i * 60, 0]).translate([x, 0, z - 6])));
  const nuts = [-22, 10].map((aside) => hexNut(5.5).translate([x, foot + 6.5, z + aside]));
  return union(flange, neck, bowl, ...screws, ...nuts, fuelHose());
}

/** To the bowl of the carburettor. */
function fuelHose(): Solid {
  const { x, z, foot } = FUEL_PUMP;
  return finish('rubber', tube([
    [x + 16, foot + 74, z - 14],
    [x + 24, foot + 80, z - 30],
    [x + 30, foot + 120, z - 46],
    [-116, 303, -50],
    [-90.5, 303, -46],
  ], { radius: 5, steps: 30, sides: 12 }));
}

/** A single one feeds the four cylinders. Its small passages are not drawn. */
export function carburettor(): Solid {
  const { x, z, foot, mouth, bore } = CARBURETTOR;
  const flange = hull(...[-24, 24].map((aside) => cylinderY(8, foot + 0.02, foot + 8, { x, z: z + aside })), cylinderY(
    22,
    foot + 0.02,
    foot + 8,
    { x, z },
  ));
  const barrel = turnedY([[0, 0.02], [21, 0.02], [21, 74], [26, 78], [26, mouth - foot], [0, mouth - foot]])
    .translate([x, foot, z]);
  const bowl = union(
    hull(
      boxBetween([x - 20, foot + 30, z - 52], [x + 20, foot + 72, z - 14]),
      boxBetween([x - 14, foot + 24, z - 46], [x + 14, foot + 26, z - 14]),
    ),
    boxBetween([x - 24, foot + 72, z - 56], [x + 24, foot + 80, z + 12]),
  );
  const starter = union(
    cylinderX(19, x - 44, x - 18, { y: foot + 76, z }),
    cylinderX(22, x - 38, x - 34, { y: foot + 76, z }),
  );
  const pump = union(
    cylinderX(14, x - 34, x - 14, { y: foot + 34, z: z - 32 }),
    cylinderZ(4, z - 34, z + 31, { x, y: foot + 14 }),
    hull(cylinderZ(6, z + 24, z + 27, { x, y: foot + 14 }), cylinderZ(4, z + 24, z + 27, { x: x - 22, y: foot + 26 })),
  );
  // Narrower in the middle: the faster air draws the fuel
  const throat = turnedY([
    [0, -1],
    [bore, -1],
    [bore, 24],
    [13, 40],
    [bore, 56],
    [bore + 4, 78],
    [bore + 5, mouth - foot + 1],
    [0, mouth - foot + 1],
  ]).translate([x, foot, z]);
  const nuts = [-24, 24].map((aside) => hexNut(5.5).translate([x, foot + 8.5, z + aside]));
  return union(flange, barrel, bowl, starter, finish('steel', pump)).subtract(throat).add(union(...nuts, plates()));
}

/** The two butterflies: the lower one is opened by the driver, the upper one closes on a cold engine. */
function plates(): Solid {
  const { x, z, foot, bore } = CARBURETTOR;
  const lower = cylinderY(bore - 0.4, -0.7, 0.7).rotate([80, 0, 0]).translate([x, foot + 14, z]);
  const upper = cylinderY(bore + 3, -0.7, 0.7).rotate([84, 0, 0]).translate([x, foot + 80, z]);
  return finish('brass', union(lower, upper));
}

/** Welded out of steel tube: from under the carburettor to both sides of the engine. */
export function inletPipe(): Solid {
  const { x, z, foot } = CARBURETTOR;
  const flange = hull(...[-24, 24].map((aside) => cylinderY(8, foot - 5, foot, { x, z: z + aside })), cylinderY(
    21,
    foot - 5,
    foot,
    { x, z },
  ));
  const outside = SIDES.map((side) => tube(intakePipe(side), { radius: INTAKE.outer, steps: 48, sides: 24 }));
  const inside = SIDES.map((side) => tube(beyond(intakePipe(side)), { radius: INTAKE.bore, steps: 48, sides: 24 }));
  return union(flange, ...outside).subtract(union(...inside));
}

/** The cast end of the pipe, one on each side: it splits in two above the head. */
export function intakeStubs(): Solid {
  const outside = CYLINDERS.map((cylinder) => (
    tube(intakeStub(cylinder), { radius: INTAKE.outer + 1, steps: 28, sides: 20 })));
  const inside = CYLINDERS.map((cylinder) => (
    tube(beyond(intakeStub(cylinder)), { radius: INTAKE.bore, steps: 28, sides: 20 })));
  return union(...outside, ...CYLINDERS.map(stubFlange)).subtract(union(...inside));
}

/** The half of the flange that is around the port of one cylinder, with its nut. */
function stubFlange(cylinder: number): Solid {
  const [x, y, z] = intakeStub(cylinder).at(-1) ?? [0, 0, 0];
  const neighbour = CYLINDERS.flatMap((other) => {
    const [at = 0, , across = 0] = intakeStub(other).at(-1) ?? [];
    return other !== cylinder && across === z ? [at] : [];
  })[0] ?? x;
  const middle = (x + neighbour) / 2;
  const stud = middle + Math.sign(x - middle) * INLET_STUD;
  const plate = hull(
    cylinderY(17.5, y + 0.02, y + 8, { x, z }),
    cylinderY(8, y + 0.02, y + 8, { x: stud, z }),
    cylinderY(8, y + 0.02, y + 8, { x: middle, z }),
  ).subtract(cylinderY(4, y - 1, y + 20, { x: stud, z }));
  return union(plate, hexNut(6).subtract(cylinderY(3.9, -2, 20)).translate([stud, y + 8.5, z]));
}

/** A little longer at both ends, to cut the pipe open. */
function beyond(path: ReturnType<typeof intakeStub>): ReturnType<typeof intakeStub> {
  const [first = [0, 0, 0], second = [0, 0, 0]] = path;
  const [last = [0, 0, 0], before = [0, 0, 0]] = path.toReversed();
  function past(from: typeof first, to: typeof first): typeof first {
    const length = Math.hypot(to[0] - from[0], to[1] - from[1], to[2] - from[2]);
    const by = 2 / length;
    return [to[0] + (to[0] - from[0]) * by, to[1] + (to[1] - from[1]) * by, to[2] + (to[2] - from[2]) * by];
  }
  return [past(second, first), ...path, past(before, last)];
}

/** Rubber: the cast ends move with their heads, the pipe with the carburettor. */
export function intakeSleeves(): Solid {
  const { x, y, ends, outer } = INTAKE;
  return union(...SIDES.map((side) => {
    const [from, to] = [ends * side - 14, ends * side + 14];
    // The cast end is a little wider than the pipe
    const joint = ends * side;
    function bore(radius: number, end: number): Solid {
      return cylinderZ(radius, Math.min(joint, end), Math.max(joint, end), { x, y });
    }
    const holes = union(bore(outer + 0.05, joint - side * 15), bore(outer + 1.25, joint + side * 15));
    const sleeve = cylinderZ(outer + 5, from, to, { x, y }).subtract(holes);
    const clamps = [from + 3, to - 6].map((z) => finish('steel', cylinderZ(outer + 6, z, z + 3, { x, y })
      .subtract(cylinderZ(outer + 4, z - 1, z + 4, { x, y }))));
    return union(sleeve, ...clamps);
  }));
}
