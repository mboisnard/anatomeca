import { finish } from '../../../modelling/finish.ts';
import { cylinderY, turnedY, boxBetween, cylinderZ, lighter, union, type ProfilePoint, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { CYLINDER_END, CYLINDERS, cylinderPosition } from '../layout.ts';
import { CYLINDER_SEAT, FIN, SPIGOT_RADIUS, STUD } from '../stations.ts';
import { ofCylinder } from './placing.ts';

/** Four copies, each with many fins: a few sides less for each. */
const SIDES = 44;
const BARREL = 49;
/** Where the shoulder of the barrel presses the head. */
export const HEAD_FACE = 203;
const FINS = { count: 14, first: 106.6, pitch: 6.6, thick: 2.2 };

/** Of cast iron, with fins instead of water. Drawn upright. Its count of fins comes from a photo of the 1945 engine. */
export function finnedCylinder(): Solid {
  const fins = Array.from({ length: FINS.count }, (_, i): ProfilePoint[] => {
    const low = FINS.first + i * FINS.pitch;
    const root = BARREL + 0.5;
    return [
      [root, low - 0.5],
      [FIN.radius, low + 0.4],
      [FIN.radius, low + FINS.thick - 0.4],
      [root, low + FINS.thick + 0.5],
    ];
  }).flat();
  const [bottom, top] = [CYLINDER_SEAT - 22, CYLINDER_END - 0.1];
  const barrel = turnedY([
    [0, bottom],
    [SPIGOT_RADIUS.foot, bottom],
    [SPIGOT_RADIUS.foot, CYLINDER_SEAT],
    [BARREL + 6, CYLINDER_SEAT],
    [BARREL + 6, CYLINDER_SEAT + 2.4],
    ...fins,
    [BARREL + 5, HEAD_FACE - 3],
    [BARREL + 5, HEAD_FACE],
    [SPIGOT_RADIUS.head - 0.1, HEAD_FACE],
    [SPIGOT_RADIUS.head - 0.1, top],
    [0, top],
  ], SIDES);
  const flats = [-1, 1].map((side) => {
    const [near, far] = [FIN.flat * side, 70 * side];
    return boxBetween([Math.min(near, far), 90, -70], [Math.max(near, far), HEAD_FACE + 1, 70]);
  });
  const studs = [-1, 1].flatMap((along) => [-1, 1].map((up) => (
    cylinderY(STUD.radius + 1.2, 90, HEAD_FACE + 1, { x: along * STUD.along, z: up * STUD.up }))));
  const bore = finish('machined-iron', cylinderY(facts.bore.value / 2, bottom - 1, top + 1));
  return lighter(barrel.subtract(union(...flats, ...studs)), 0.4).subtract(bore);
}

/** Sixteen long studs, screwed in the crankcase. They hold the heads and the cylinders at once. */
export function cylinderStuds(): Solid {
  return union(...CYLINDERS.flatMap((cylinder) => [-1, 1].flatMap((along) => [-1, 1].map((up) => (
    ofCylinder(cylinder, cylinderZ(STUD.radius - 0.1, CYLINDER_SEAT - 13.8, STUD_END[up > 0 ? 'above' : 'below']))
      .translate([cylinderPosition(cylinder) + along * STUD.along, up * STUD.up, 0]))))));
}

/** The upper nuts are outside, next to the spark plugs. The lower ones are inside the rocker box. */
export const STUD_END = { above: 259.5, below: 305 };
