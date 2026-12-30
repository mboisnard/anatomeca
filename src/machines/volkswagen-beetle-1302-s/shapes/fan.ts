import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, plateX, turnedX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { groovedRim, vBeltLink } from '../../../modelling/v-belt.ts';
import { facts } from '../facts.ts';
import { BELT_WIDTH, crankPulleyDiameter, fanAxis } from '../fan-drive.ts';
import { BELT_PLANE, FAN, GENERATOR } from '../stations.ts';

/** What the belt turns, drawn on the main axis. */
const SHAFT = 8.5;

/** A wheel of blades: it takes the air in its middle, and throws it out all around. */
export function coolingFan(): Solid {
  const { back, front, radius } = FAN;
  const { value: count } = facts.fanBlades;
  const mouth = facts.fanInletDiameter.value / 2;
  const plate = turnedX([
    [SHAFT + 0.1, back - 6],
    [22, back - 6],
    [24, back + 12],
    [40, back + 9],
    [58, back + 1.6],
    [radius, back + 1.6],
    [radius, back],
    [56, back],
    [38, back + 6],
    [28, back + 9],
    [26, back - 1],
    [SHAFT + 0.1, back - 1],
  ]);
  const ring = turnedX([[mouth, front - 1.4], [mouth, front], [radius, front], [radius, front - 1.4]]);
  const blades = Array.from({ length: count }, (_, i) => blade((i / count) * 2 * Math.PI, [back + 1, front - 1]));
  return union(plate, ring, ...blades);
}

/** Bent forwards: its outer edge goes first. The fan turns from the top towards the right of the car. */
function blade(at: number, [from, to]: readonly [number, number]): Solid {
  const outer = FAN.radius - 0.5;
  const bend = [[82, 0], [92, 0.02], [103, 0.07], [outer, 0.16]] as const;
  const thick = 0.018;
  const outline = [
    ...bend.map(([radius, lead]) => around(radius, at + lead)),
    ...bend.toReversed().map(([radius, lead]) => around(radius, at + lead - thick)),
  ];
  return plateX(outline, from, to);
}

function around(radius: number, angle: number): SidePoint {
  return [radius * Math.sin(angle), radius * Math.cos(angle)];
}

/** One shaft for the pulley, the generator and the fan. */
export function generatorShaft(): Solid {
  const radius = facts.generatorPulleyDiameter.value / 2;
  const pulley = turnedX([
    [SHAFT - 1, BELT_PLANE - 5],
    [24, BELT_PLANE - 5],
    [36, BELT_PLANE - 1],
    [radius - 9, BELT_PLANE - 2],
    ...groovedRim(2 * radius, BELT_WIDTH).map(([at, x]) => [at, BELT_PLANE + x] as const),
    [radius - 9, BELT_PLANE + 1.5],
    [36, BELT_PLANE + 2.5],
    [22, BELT_PLANE + 4],
    [16, GENERATOR.rear - 1],
    [SHAFT - 1, GENERATOR.rear - 1],
  ]);
  return union(
    pulley,
    finish('steel', union(
      cylinderX(SHAFT, BELT_PLANE - 16, FAN.back + 18),
      cylinderX(17, BELT_PLANE - 7, BELT_PLANE - 5),
      hexagonX(22, BELT_PLANE - 15, BELT_PLANE - 6),
      hexagonX(30, FAN.back - 0.9, FAN.back + 12),
    )),
  );
}

/** Pressed out of sheet, with a hub that goes through the crankcase. */
export function crankshaftPulley(): Solid {
  const radius = crankPulleyDiameter / 2;
  const sheet = turnedX([
    [15.05, BELT_PLANE - 4],
    [26, BELT_PLANE - 4],
    [32, BELT_PLANE + 4],
    [50, BELT_PLANE + 4],
    [56, BELT_PLANE - 4],
    [radius - 9, BELT_PLANE - 3],
    ...groovedRim(2 * radius, BELT_WIDTH).map(([at, x]) => [at, BELT_PLANE + x] as const),
    [radius - 9, BELT_PLANE - 0.5],
    [58, BELT_PLANE - 1.5],
    [51, BELT_PLANE + 6.5],
    [23, BELT_PLANE + 6.5],
    [23, -190],
    [15.05, -190],
  ]);
  const bolt = finish('steel', union(
    cylinderX(9.8, BELT_PLANE - 5, BELT_PLANE + 26),
    cylinderX(21, BELT_PLANE - 7.5, BELT_PLANE - 4),
    hexagonX(30, BELT_PLANE - 20, BELT_PLANE - 7),
  ).subtract(boxBetween([BELT_PLANE - 21, -2, -30], [BELT_PLANE - 16, 2, 30])));
  return union(sheet, bolt);
}

export function beltLink(): Solid {
  return vBeltLink(BELT_WIDTH);
}

/** In its place. What is inside is not documented: it is left empty. */
export function generator(): Solid {
  const { rear, front, radius } = GENERATOR;
  const outside = turnedX([
    [0, rear],
    [20, rear],
    [24, rear + 7],
    [radius - 6, rear + 9],
    [radius, rear + 14],
    [radius, front - 14],
    [radius - 6, front - 8],
    [28, front - 6],
    [24, front],
    [0, front],
  ]);
  const inside = turnedX([
    [0, rear + 16],
    [radius - 7, rear + 16],
    [radius - 4, rear + 20],
    [radius - 4, front - 20],
    [radius - 7, front - 16],
    [0, front - 16],
  ]);
  // The openings by which it cools itself, at its rear end
  const slots = Array.from({ length: 6 }, (_, i) => (
    boxBetween([rear + 18, 30, -9], [rear + 30, 60, 9]).rotate([30 + i * 60, 0, 0])));
  return outside.subtract(union(inside, cylinderX(SHAFT + 0.1, rear - 1, front + 1), ...slots))
    .translate([0, fanAxis.y, fanAxis.z]);
}
