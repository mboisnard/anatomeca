import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  turnedX,
  turnedY,
  union,
  type ProfilePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { alternator, coolantPump, oilFilter, vBeltPlane } from '../layout.ts';
import { COOLANT_PUMP_PAD } from './castings.ts';

/**
 * What the V-belt drives. Each part is drawn around its own axis, with the middle of the belt at x = 0. Outlines come
 * from the photos of the FIA form: only the dimensions read from `facts` are documented.
 */
const HALF_BELT = facts.vBeltWidth.value / 2;
/** From the line where the belt runs to its back, and to its narrow side. */
const [BACK, FRONT] = [2, 6];
/** How much half the belt narrows for each millimetre towards the axis. */
const FLANK = Math.tan((19 * Math.PI) / 180);
const RIM = 7;

function halfBeltAt(height: number): number {
  return HALF_BELT - (BACK - height) * FLANK;
}

/**
 * A piece of belt about as long as the belt is wide, upright, with its narrow side at -z and a groove across its back.
 * It is shorter on the inside, so that two pieces do not run into each other around a pulley.
 */
export function vBeltLink(): Solid {
  const half = HALF_BELT + 0.1;
  const narrow = halfBeltAt(-FRONT);
  const wide = halfBeltAt(BACK - 0.7);
  return union(
    hull(
      boxBetween([-narrow, -half + 0.8, -FRONT], [narrow, half - 0.8, -FRONT + 0.1]),
      boxBetween([-wide, -half, BACK - 0.8], [wide, half, BACK - 0.7]),
    ),
    boxBetween([-wide, -half + 1, BACK - 0.8], [wide, half - 1, BACK]),
  );
}

/** The edge of a pulley and its groove, from left to right. The belt only leaves it 0.3 mm on each side. */
function groovedRim(diameter: number): ProfilePoint[] {
  const radius = diameter / 2;
  const [edge, bottom] = [halfBeltAt(3) + 0.3, halfBeltAt(-FRONT - 2) + 0.3];
  return [
    [radius + 2, -RIM],
    [radius + 3, -RIM + 1],
    [radius + 3, -edge],
    [radius - FRONT - 2, -bottom],
    [radius - FRONT - 2, bottom],
    [radius + 3, edge],
    [radius + 3, RIM - 1],
    [radius + 2, RIM],
  ];
}

export function crankshaftPulley(): Solid {
  const wheel = turnedX([
    [15.2, -3],
    [30, -3],
    [36, -RIM],
    ...groovedRim(facts.crankshaftPulleyDiameter.value),
    [40, RIM],
    [36, 4],
    [22, 4],
    [22, 9],
    [15.2, 9],
  ]);
  const bolts = around(4).map((angle) => cylinderX(5, -7, 0, { y: 23 }).rotate([angle, 0, 0]));
  const noseBolt = union(cylinderX(18, -6, -2.4), cylinderX(13, -13, -5));
  return union(wheel, noseBolt, ...bolts).translate([vBeltPlane, 0, 0]);
}

function around(count: number): number[] {
  return Array.from({ length: count }, (_, i) => (i * 360) / count);
}

/** Where the front wall of the pump is, and its bore. */
const PUMP = { wall: 55, back: 94, bore: 8.6 };
/** From the axis of the pump back to the block. */
const PUMP_FACE = coolantPump[2] - COOLANT_PUMP_PAD;
/** Where the alternator hangs, from its own axis. */
const PIVOT = -77;

/** The dished pulley, the shaft and the wheel with blades: they turn as one. */
export function coolantPumpImpeller(): Solid {
  const radius = facts.coolantPumpPulleyDiameter.value / 2;
  const pulley = turnedX([
    [0, -19],
    [38, -19],
    [radius - 10, -RIM],
    ...groovedRim(facts.coolantPumpPulleyDiameter.value),
    [radius - 12, RIM],
    [radius - 12, -4],
    [36, -16],
    [0, -16],
  ]);
  const bolts = around(3).map((angle) => cylinderX(5.5, -25, -18, { y: 22 }).rotate([angle, 0, 0]));
  const blades = around(7).map((angle) => (
    boxBetween([PUMP.wall + 9, 8, -1.2], [PUMP.wall + 24, 36, 1.2]).rotate([angle, 0, 0])));
  const disc = cylinderX(36, PUMP.wall + 7, PUMP.wall + 10);
  return union(pulley, ...bolts, cylinderX(8, -17, PUMP.wall + 26), disc, ...blades);
}

/** The housing, bolted to the front of the block, and the arm that carries the alternator. */
export function coolantPumpHousing(): Solid {
  const { wall, back, bore } = PUMP;
  const lugs = around(6).map((angle) => (
    cylinderX(7, wall - 2, wall + 9, { y: 47 }).rotate([angle + 30, 0, 0])));
  const outside = union(
    cylinderX(16, -11, wall),
    cylinderX(47, wall, wall + 9),
    ...lugs,
    cylinderX(44, wall + 9, back),
    hull(cylinderX(28, back - 2, back + 24), cylinderX(20, back + 4, back + 30, { y: -28, z: 4 })),
    cylinderX(17, back + 28, back + 66, { y: -28, z: 4 }),
    cylinderX(10, back + 20, back + 60, { y: 14, z: 4 }),
    boxBetween([wall + 7, -32, -PUMP_FACE], [back + 20, 26, -20]),
    alternatorArm(),
  );
  return outside
    .subtract(union(
      cylinderX(bore, -20, back),
      cylinderX(12, -20, wall - 8),
      cylinderX(39, wall + 5, back - 4),
      cylinderX(20, back - 5, back + 20),
      hull(cylinderX(17, back + 6, back + 20), cylinderX(14, back + 6, back + 26, { y: -28, z: 4 })),
      cylinderX(14, back + 20, back + 70, { y: -28, z: 4 }),
      cylinderX(7, back + 10, back + 70, { y: 14, z: 4 }),
      boxBetween([-100, -200, -200], [300, 300, -PUMP_FACE]),
    ))
    .translate([...coolantPump]);
}

function alternatorArm(): Solid {
  const pivot = { y: alternator[1] - coolantPump[1] + PIVOT, z: alternator[2] - coolantPump[2] };
  const [from, to] = [PUMP.wall + 32, PUMP.wall + 58];
  return union(
    hull(cylinderX(9, from, to, pivot), cylinderX(12, from, to, { y: 30, z: 2 })),
    cylinderX(4.5, from - 18, to + 5, pivot),
  );
}

/** Along the axis: the walls of the housing, and the iron ring that carries the windings. */
const ALTERNATOR = { front: 74, ring: 96, ringEnd: 114, back: 166 };

/** The pulley, the fan, the shaft and the two claws that hold the winding between them. */
export function alternatorRotor(): Solid {
  const { front, ring } = ALTERNATOR;
  const pulley = turnedX([
    [8, -RIM],
    ...groovedRim(facts.alternatorPulleyDiameter.value),
    [20, RIM],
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
  const ear = hull(cylinderX(9, front, front + 10, { y: PIVOT }), cylinderX(18, front, front + 10, { y: -44 }));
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
      cylinderX(5, front - 5, front + 15, { y: PIVOT }),
      cylinderX(3.5, front - 5, front + 15, { y: 70 }),
    ))
    .translate([...alternator]);
}

/** The sealed can, screwed under a cast flange that also carries the oil pressure switch. */
export function oilFilterOnFlange(): Solid {
  const radius = facts.oilFilterDiameter.value / 2;
  const [x, , z] = oilFilter;
  const can = turnedY([
    [0, -17],
    [radius - 9, -17],
    [radius - 3, -14],
    [radius, -8],
    [radius, 80],
    [radius - 2, 86],
    [0, 86],
  ]).translate([x, 0, z]);
  const flange = union(
    cylinderY(radius - 1, 86, 96, { x, z }),
    hull(cylinderY(radius - 6, 95, 102, { x, z }), boxBetween([x - 14, 104, 128.2], [x + 24, 140, 134])),
    cylinderY(11, 96, 152, { x: x - 14, z: 148 }),
  );
  const pressureSwitch = union(hexNut(9), cylinderY(6, 5, 20)).translate([x - 14, 152, 148]);
  const screws = [[-12, 134], [18, 134], [18, 112]].map(([dx = 0, y = 0]) => (
    hexNut(6).rotate([90, 0, 0]).translate([x + dx, y, 134 + (140 - y) * 0.55])));
  return union(can, finish('aluminium', flange), finish('steel', pressureSwitch), ...screws);
}
