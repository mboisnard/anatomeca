import { alternatorHousing as drawHousing, alternatorRotor as drawRotor } from '../../../modelling/alternator.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderY, hull, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { groovedRim, V_PULLEY_RIM, vBeltLink as drawVBeltLink } from '../../../modelling/v-belt.ts';
import { alternator, coolantPump, vBeltPlane } from '../accessory-drive.ts';
import { facts } from '../facts.ts';
import { BLOCK_END, COOLANT_INLET } from './block.ts';
import { NOSE_END, NOSE_RADIUS } from './bottom-end.ts';

/**
 * What the V-belt drives. Each part is drawn around its own axis, with the middle of the belt at x = 0. Outlines are
 * measured on the front views of the American manual, p. 63 and 65, and on the section of the workshop manual, p. B2.
 */
const { value: BELT_WIDTH } = facts.vBeltWidth;

export function vBeltLink(): Solid {
  return drawVBeltLink(BELT_WIDTH);
}

/** A cone around the nose of the crankshaft, and the ring that dampens its vibrations. */
export function crankshaftPulley(): Solid {
  const end = NOSE_END - vBeltPlane;
  const radius = facts.crankshaftPulleyDiameter.value / 2;
  const cone = turnedX([
    [radius - 12, -V_PULLEY_RIM],
    ...groovedRim(facts.crankshaftPulleyDiameter.value, BELT_WIDTH),
    [radius - 6, V_PULLEY_RIM],
    [33, 26],
    [33, 38],
    [24, 40],
    [24, 129],
    [NOSE_RADIUS + 0.3, 129],
    [NOSE_RADIUS + 0.3, end - 0.5],
    [12, end - 0.5],
    [12, end - 6],
    [28, end - 6],
  ]);
  const ring = turnedX([[30, 30], [52, 26], [71, 24], [71, 54], [52, 54], [50, 38], [30, 38]]);
  const bolt = union(cylinderX(19, end - 9, end - 5.9), hexagon(16, end - 24, end - 8));
  return union(cone, ring, bolt);
}

function hexagon(radius: number, from: number, to: number): Solid {
  return hull(...[0, 60, 120].map((angle) => (
    boxBetween([from, -radius * 0.866, -radius / 2], [to, radius * 0.866, radius / 2]).rotate([angle, 0, 0]))));
}

/** From the middle of the belt: the front wall of the pump, and the block that it is bolted to. */
const PUMP = { wall: 84, back: -BLOCK_END - vBeltPlane - 0.3 };
const BLADES = 5;

/** The pulley, the shaft and the wheel with blades: they turn as one. */
export function coolantPumpImpeller(): Solid {
  const radius = facts.coolantPumpPulleyDiameter.value / 2;
  const pulley = turnedX([
    [0, -4],
    [radius - 10, -V_PULLEY_RIM],
    ...groovedRim(facts.coolantPumpPulleyDiameter.value, BELT_WIDTH),
    [radius - 11, V_PULLEY_RIM],
    [radius - 13, 0],
    [16, 4],
    [16, 24],
    [0, 24],
  ]);
  const blades = Array.from({ length: BLADES }, (_, i) => (
    boxBetween([PUMP.back - 30, 8, -1.5], [PUMP.back - 9, 35, 1.5]).rotate([(i * 360) / BLADES, 0, 0])));
  const disc = cylinderX(36, PUMP.back - 33, PUMP.back - 29);
  return union(finish('painted-steel', pulley), hexagon(9, -12, -3), cylinderX(8, 20, PUMP.back - 8), disc, ...blades);
}

/** The housing, bolted between the two banks, and the neck of the thermostat above it. */
export function coolantPumpHousing(): Solid {
  const { wall, back } = PUMP;
  const thermostat = { y: 119, x: wall + 30 };
  // Its foot rests on the end of the block, between the two banks
  const [low, high] = [123, 162].map((y) => y - facts.coolantPumpHeight.value);
  const corners = [low, high].flatMap((y = 0) => [-52, 52].map((z) => ({ y, z })));
  const foot = hull(...corners.map((at) => cylinderX(9, back - 12, back, at)));
  const screws = corners.map((at) => hexagon(6, back - 18, back - 11).translate([0, at.y, at.z]));
  const outside = union(
    turnedX([[0, 30], [17, 30], [19, wall - 6], [44, wall + 6], [50, wall + 14], [50, back], [0, back]]),
    foot,
    ...screws,
    cylinderY(18, 30, thermostat.y, { x: thermostat.x }),
    cylinderX(27, thermostat.x - 32, thermostat.x + 26, { y: thermostat.y }),
    cylinderX(30, thermostat.x - 8, thermostat.x, { y: thermostat.y }),
    cylinderY(9, thermostat.y + 20, thermostat.y + 38, { x: thermostat.x - 12 }),
  );
  return outside.subtract(union(
    cylinderX(8.6, 0, back),
    cylinderX(40, back - 38, back - 5),
    cylinderX(COOLANT_INLET.radius, back - 10, back + 1, { y: COOLANT_INLET.y - facts.coolantPumpHeight.value }),
    cylinderY(14, 36, thermostat.y, { x: thermostat.x }),
    cylinderX(21, thermostat.x - 40, thermostat.x + 21, { y: thermostat.y }),
  )).translate([...coolantPump]);
}

/** Measured against the alternator that is drawn once for all machines. */
const SCALE = 73 / 62.5;
/** Turns its two ears to where its bracket and its strap hold it. */
const LEAN = 51;

export function alternatorRotor(): Solid {
  return drawRotor(facts.alternatorPulleyDiameter.value, BELT_WIDTH);
}

export function alternatorHousing(): Solid {
  return drawHousing().scale([1, SCALE, SCALE]).rotate([LEAN, 0, 0]).translate([...alternator]);
}
