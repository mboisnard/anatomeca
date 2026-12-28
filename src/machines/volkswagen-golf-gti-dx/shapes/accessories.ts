import {
  ALTERNATOR_PIVOT,
  alternatorHousing as drawAlternatorHousing,
  alternatorRotor as drawAlternatorRotor,
} from '../../../modelling/alternator.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, drilled, hull, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { groovedRim, V_PULLEY_RIM, vBeltLink as drawVBeltLink } from '../../../modelling/v-belt.ts';
import { PUMP_PIPES, pumpOutlet } from '../coolant-ways.ts';
import { facts } from '../facts.ts';
import { alternator, coolantPump, vBeltPlane } from '../layout.ts';
import { COOLANT_PUMP_PAD } from './castings.ts';
import { PIPE } from './coolant-spaces.ts';
import { drill } from './oil-drillings.ts';

/**
 * What the V-belt drives. Each part is drawn around its own axis, with the middle of the belt at x = 0. Outlines come
 * from the photos of the FIA form: only the dimensions read from `facts` are documented.
 */
export function vBeltLink(): Solid {
  return drawVBeltLink(facts.vBeltWidth.value);
}

export function crankshaftPulley(): Solid {
  const wheel = turnedX([
    [15.2, -3],
    [30, -3],
    [36, -V_PULLEY_RIM],
    ...groovedRim(facts.crankshaftPulleyDiameter.value, facts.vBeltWidth.value),
    [40, V_PULLEY_RIM],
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

/** The dished pulley, the shaft and the wheel with blades: they turn as one. */
export function coolantPumpImpeller(): Solid {
  const radius = facts.coolantPumpPulleyDiameter.value / 2;
  const pulley = turnedX([
    [0, -19],
    [38, -19],
    [radius - 10, -V_PULLEY_RIM],
    ...groovedRim(facts.coolantPumpPulleyDiameter.value, facts.vBeltWidth.value),
    [radius - 12, V_PULLEY_RIM],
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
  const { bypass, radiator } = PUMP_PIPES;
  const lugs = around(6).map((angle) => (
    cylinderX(7, wall - 2, wall + 9, { y: 47 }).rotate([angle + 30, 0, 0])));
  const outside = union(
    cylinderX(16, -11, wall),
    cylinderX(47, wall, wall + 9),
    ...lugs,
    cylinderX(44, wall + 9, back),
    hull(cylinderX(28, back - 2, back + 24), cylinderX(20, back + 4, back + 30, radiator)),
    cylinderX(17, back + 28, radiator.end, radiator),
    hull(cylinderX(28, back - 2, back + 24), cylinderX(PIPE + 2, back + 4, back + 28, bypass)),
    cylinderX(PIPE, back + 20, bypass.end, bypass),
    drilled(pumpOutlet.through, pumpOutlet.radius + 5),
    boxBetween([wall + 7, -32, -PUMP_FACE], [back + 20, 26, -20]),
    alternatorArm(),
  );
  return outside
    .subtract(union(
      cylinderX(bore, -20, back),
      cylinderX(12, -20, wall - 8),
      cylinderX(39, wall + 5, back - 4),
      cylinderX(20, back - 5, back + 20),
      hull(cylinderX(17, back + 6, back + 20), cylinderX(14, back + 6, back + 26, radiator)),
      cylinderX(14, back + 20, radiator.end + 1, radiator),
      hull(cylinderX(17, back + 6, back + 20), cylinderX(PIPE - 2, back + 6, back + 24, bypass)),
      cylinderX(PIPE - 2, back + 20, bypass.end + 1, bypass),
      drill(pumpOutlet),
      boxBetween([-100, -200, -200], [300, 300, -PUMP_FACE]),
    ))
    .translate([...coolantPump]);
}

function alternatorArm(): Solid {
  const pivot = { y: alternator[1] - coolantPump[1] + ALTERNATOR_PIVOT.y, z: alternator[2] - coolantPump[2] };
  // It starts where the ear of the alternator ends: one bolt holds them together
  const { from: ear, to: from } = ALTERNATOR_PIVOT;
  const to = PUMP.wall + 58;
  return union(
    hull(cylinderX(9, from, to, pivot), cylinderX(12, from, to, { y: 30, z: 2 })),
    finish('steel', union(
      cylinderX(4.5, ear - 1, to + 5, pivot),
      hexNut(8).rotate([0, 0, 90]).translate([ear - 0.5, pivot.y, pivot.z]),
      hexNut(8).rotate([0, 0, -90]).translate([to, pivot.y, pivot.z]),
    )),
  );
}

export function alternatorRotor(): Solid {
  return drawAlternatorRotor(facts.alternatorPulleyDiameter.value, facts.vBeltWidth.value);
}

export function alternatorHousing(): Solid {
  return drawAlternatorHousing().translate([...alternator]);
}
