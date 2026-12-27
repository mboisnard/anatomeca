import { toDegrees } from '../../../core/angle.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  cylinderZ,
  turnedY,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { CYLINDERS, distributor, distributorAxis, distributorDrive, sparkPlugPlacement } from '../layout.ts';
import { rotorAngle, terminalAngle } from '../motion.ts';

/** Along the front axis: the electrodes are at the origin, the terminal at the far end. */
export function sparkPlug(): Solid {
  const ribs = [42, 46, 50, 54].map((z) => cylinderZ(5.7, z, z + 2));
  const hexagon = cylinderZ(10.4, 24, 34).intersect(union(...[0, 60, 120].map((angle) => (
    cylinderZ(10.4, 24, 34).scale([1, 0.5, 1]).rotate([0, 0, angle])))));
  const thread = Array.from({ length: 11 }, (_, i) => cylinderZ(7, 3 + i * 1.5, 3.8 + i * 1.5));
  const shell = union(
    cylinderZ(6.4, 1, 20),
    ...thread,
    cylinderZ(9.6, 20, 24),
    hexagon,
    cylinderZ(8.6, 34, 37),
    cylinderZ(1.1, -3.4, 2, { x: 4.8 }),
    cylinderZ(1.1, 0, 6).rotate([0, -90, 0]).translate([5.4, 0, -3.2]),
  );
  const terminal = union(cylinderZ(2.6, 58, 60), cylinderZ(3.4, 60, 67));
  const insulator = union(cylinderZ(5.1, 36, 58), ...ribs);
  return union(finish('steel', shell), insulator, finish('steel', terminal), finish('steel', cylinderZ(1.3, -1.5, 2)));
}

/** From the gear of the distributor up to its cap, and to the top of the terminals. */
const CAP = 113;
const TERMINALS = { distance: 19, top: 168 };

/** Leans a solid drawn upright on the gear of the distributor. */
export function leaned(solid: Solid): Solid {
  return solid.rotate([0, 0, -facts.distributorLean.value]);
}

/** Where a terminal stands around the axis of the distributor. */
function terminal(cylinder: number): { x: number; z: number } {
  const angle = terminalAngle(cylinder);
  return { x: TERMINALS.distance * Math.sin(angle), z: TERMINALS.distance * Math.cos(angle) };
}

/** The housing, its cap with one terminal per cylinder around that of the coil, and the vacuum capsule. */
export function distributorHousing(): Solid {
  const housing = turnedY([[6.5, 20], [15.5, 20], [15.5, 62], [28, 72], [28, CAP], [25, CAP], [25, 75], [6.5, 66]]);
  const cap = turnedY([
    [25, CAP],
    [31, CAP],
    [31, CAP + 6],
    [29, CAP + 28],
    [25, CAP + 32],
    [0, CAP + 32],
    [0, CAP + 28],
    [25, CAP + 28],
  ]);
  const towers = [{ x: 0, z: 0 }, ...CYLINDERS.map(terminal)].map((at) => cylinderY(6.5, CAP + 30, TERMINALS.top, at));
  const capsule = union(
    boxBetween([24, 84, -6], [36, 94, 6]),
    coneX([13, 20], 32, 38, { y: 89 }),
    cylinderX(21, 38, 40, { y: 89 }),
    coneX([20, 11], 40, 47, { y: 89 }),
    cylinderX(3, 46, 53, { y: 89 }),
  ).subtract(cylinderY(26, 70, 110));
  const clips = [-1, 1].map((side) => boxBetween([-4, 98, side * 29.5 - 1.5], [4, CAP + 12, side * 29.5 + 1.5]));
  const upright = union(
    housing,
    finish('black-plastic', union(cap, ...towers)),
    finish('steel', union(capsule, ...clips)),
  );
  return leaned(upright).translate([...distributor]);
}

/** Around the centre of its gear, already leaning. The arm points to the front. */
export function distributorRotor(): Solid {
  // When cylinder 1 fires, a gap faces the tooth of the intermediate shaft, at the back
  const gapAtTheBack = -90 + 180 / distributorDrive.distributor.teeth;
  const wheel = gear(distributorDrive.distributor, -11, 11)
    .rotate([gapAtTheBack, 0, 90])
    .rotate([0, -toDegrees(rotorAngle(0)), 0]);
  const arm = union(cylinderY(13, CAP + 5, CAP + 14), boxBetween([-6, CAP + 9, 0], [6, CAP + 15, 20]));
  const contact = boxBetween([-3, CAP + 14, 0], [3, CAP + 16.5, 23]);
  return leaned(
    union(wheel, cylinderY(5.5, -18, CAP + 6), finish('black-plastic', arm), finish('polished-steel', contact)),
  );
}

/** On the axis of a terminal, at this distance from its top. */
function aboveTerminal(cylinder: number, distance: number): Point {
  const { x, z } = terminal(cylinder);
  const height = TERMINALS.top + distance;
  const [sine, cosine] = distributorAxis;
  return [
    distributor[0] + x * cosine + height * sine,
    distributor[1] - x * sine + height * cosine,
    distributor[2] + z,
  ];
}

/** One lead per cylinder, with a boot at each end. */
export function ignitionLeads(): Solid {
  return union(...CYLINDERS.map((cylinder) => {
    const { position, rotation } = sparkPlugPlacement(cylinder);
    const lean = (rotation.angle * 180) / Math.PI;
    const plugBoot = union(cylinderZ(10, 38, 78), cylinderZ(7, 76, 98))
      .subtract(cylinderZ(7.2, 30, 69))
      .rotate([lean, 0, 0])
      .translate([...position]);

    const at = terminal(cylinder);
    const { top } = TERMINALS;
    const capBoot = leaned(
      union(cylinderY(9, top - 12, top + 8, at), cylinderY(6, top + 6, top + 24, at))
        .subtract(cylinderY(7, top - 20, top + 1, at)),
    ).translate([...distributor]);
    const [x, , z] = aboveTerminal(cylinder, 20);

    function alongPlug(distance: number): Point {
      return [
        position[0],
        position[1] - distance * Math.sin(rotation.angle),
        position[2] + distance * Math.cos(rotation.angle),
      ];
    }
    const [, y] = alongPlug(98);
    const crest = y + 40 + 6 * (CYLINDERS.length - cylinder);
    const lead = tube([
      alongPlug(94),
      alongPlug(112),
      [position[0] + (x - position[0]) * 0.3, crest, z * 0.45 + 60],
      [position[0] + (x - position[0]) * 0.75, crest, z * 0.75 + 30],
      aboveTerminal(cylinder, 45),
      aboveTerminal(cylinder, 20),
    ], { radius: 3.5, steps: 40, sides: 10 });
    return union(plugBoot, capBoot, lead);
  }));
}
