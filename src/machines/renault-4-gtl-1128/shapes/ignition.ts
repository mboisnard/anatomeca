import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  coneX,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  turnedY,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { cylinderPosition, CYLINDERS, GEAR_HEIGHT, onDistributor } from '../layout.ts';
import { towerAngle } from '../motion.ts';
import { plugAxis } from '../passages.ts';
import { CLAMP_STUD, DISTRIBUTOR_BORE, DISTRIBUTOR_SEAT } from '../stations.ts';
import { leaned, leaning } from './oil.ts';

/** Heights along the shaft of the distributor. Read on photo C of the FIA form, from the left side of the car. */
const SEAT = DISTRIBUTOR_SEAT;
const CAP = SEAT + 50;
const TOWERS = { distance: 17.5, top: CAP + 44 };
const SHAFT = 5;

function tower(cylinder: number): { x: number; z: number } {
  const angle = towerAngle(cylinder);
  return { x: TOWERS.distance * Math.cos(angle), z: -TOWERS.distance * Math.sin(angle) };
}

/** Its housing goes down into the block, its brown cap has one tower for each cylinder around that of the coil. */
export function distributor(): Solid {
  const housing = turnedY([
    [SHAFT + 0.1, SEAT - 38],
    [DISTRIBUTOR_BORE.gear - 0.1, SEAT - 38],
    [DISTRIBUTOR_BORE.gear - 0.1, SEAT],
    [19, SEAT],
    [19, SEAT + 14],
    [28, SEAT + 24],
    [28, CAP],
    [25.5, CAP],
    [25.5, SEAT + 26],
    [SHAFT + 0.1, SEAT + 22],
  ]);
  const cap = finish('dark-brown-plastic', union(
    turnedY([
      [25.5, CAP],
      [29, CAP],
      [29, CAP + 6],
      [27, CAP + 24],
      [22, CAP + 28],
      [0, CAP + 28],
      [0, CAP + 24],
      [21, CAP + 24],
      [24, CAP + 21],
    ]),
    ...[{ x: 0, z: 0 }, ...CYLINDERS.map(tower)].map((at) => cylinderY(6, CAP + 26, TOWERS.top, at)),
  ));
  // The vacuum of the carburettor moves the spark earlier
  const capsule = finish('steel', union(
    boxBetween([26, SEAT + 30, -6], [40, SEAT + 38, 6]),
    coneX([12, 20], 36, 41, { y: SEAT + 34 }),
    cylinderX(21, 41, 43, { y: SEAT + 34 }),
    coneX([20, 9], 43, 50, { y: SEAT + 34 }),
    cylinderX(3, 49, 58, { y: SEAT + 34 }),
  ).rotate([0, -35, 0]));
  const clips = finish('steel', union(...[-1, 1].map((side) => (
    boxBetween([-4, SEAT + 38, side * 28.5 - 1.5], [4, CAP + 12, side * 28.5 + 1.5])))));
  const clamp = hull(cylinderY(20, SEAT + 4, SEAT + 8), cylinderY(8, SEAT + 4, SEAT + 8, CLAMP_STUD))
    .subtract(cylinderY(18.9, 0, 400));
  const foot = hull(cylinderY(8, SEAT, SEAT + 5, CLAMP_STUD), cylinderY(8, SEAT, SEAT + 5, { x: -14 }))
    .subtract(cylinderY(18.9, 0, 400));
  const stud = finish('steel', union(
    hexNut(8).translate([CLAMP_STUD.x, SEAT + 8, 0]),
    cylinderY(3.5, SEAT - 12, SEAT + 9, CLAMP_STUD),
  ));
  return leaning(union(housing, cap, capsule, clips, clamp, foot, stud));
}

/** Around its axis, already leaning. The arm points at the flywheel. */
export function distributorRotor(): Solid {
  return leaned(union(
    cylinderY(SHAFT, GEAR_HEIGHT + 24.2, CAP + 4),
    boxBetween([-9, GEAR_HEIGHT + 17.2, -2.3], [9, GEAR_HEIGHT + 24.2, 2.3])
      .intersect(cylinderY(8.8, 0, 400))
      // The slot below it faces the flywheel when cylinder 1 fires
      .rotate([0, facts.distributorFirstTower.value, 0]),
    finish('black-plastic', union(
      cylinderY(10, CAP + 2, CAP + 12),
      boxBetween([0, CAP + 7, -5], [16, CAP + 13, 5]),
    )),
    finish('brass', boxBetween([0, CAP + 13, -2.5], [19.5, CAP + 14.5, 2.5])),
  ));
}

/** A point on the axis of a spark plug, whose electrodes are at 0. */
function alongPlug(cylinder: number, distance: number): Point {
  const [x, y, z] = plugAxis.position;
  return [
    cylinderPosition(cylinder) + x,
    y - distance * Math.sin(plugAxis.angle),
    z + distance * Math.cos(plugAxis.angle),
  ];
}

/** One lead for each cylinder, with a boot at both ends. That of the coil goes to the body of the car: left out. */
export function ignitionLeads(): Solid {
  return union(...CYLINDERS.map((cylinder) => {
    const at = tower(cylinder);
    const lean = (plugAxis.angle * 180) / Math.PI;
    const plugBoot = union(cylinderZ(9.5, 38, 76), cylinderZ(6.5, 74, 92))
      .subtract(union(cylinderZ(5.8, 37, 68), cylinderZ(8.7, 30, 39)))
      .rotate([lean, 0, 0])
      .translate([...alongPlug(cylinder, 0)]);
    const { top } = TOWERS;
    const capBoot = leaning(
      union(cylinderY(8.2, top - 11, top + 8, at), cylinderY(5.6, top + 6, top + 22, at))
        .subtract(cylinderY(6.1, top - 20, top + 0.1, at)),
    );
    function aboveTower(distance: number): Point {
      const [x, y, z] = onDistributor([at.x, top + distance, at.z]);
      return [x, y, z];
    }
    const [x, y, z] = aboveTower(20);
    const [plugX, plugY, plugZ] = alongPlug(cylinder, 118);
    const outer = Math.abs(cylinderPosition(cylinder)) > 100;
    const crest = y + (outer ? 46 : 30);
    const lead = tube([
      alongPlug(cylinder, 88),
      alongPlug(cylinder, 104),
      [plugX, plugY + 34, plugZ + 6],
      [plugX + (x - plugX) * 0.35, crest - 6, (plugZ + z) / 2 + 6],
      [x + (plugX - x) * 0.18, crest, z],
      aboveTower(34),
      aboveTower(18),
    ], { radius: 3.5, steps: 40, sides: 10 });
    return union(plugBoot, capBoot, lead);
  }));
}
