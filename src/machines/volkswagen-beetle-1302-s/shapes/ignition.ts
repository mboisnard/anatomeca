import { crossedHelices } from '../../../core/mechanisms/crossed-gears.ts';
import type { Vector } from '../../../core/vector.ts';
import { finish } from '../../../modelling/finish.ts';
import { gear } from '../../../modelling/gear.ts';
import { boxBetween, cylinderY, hull, turnedY, union, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { firing } from '../facts.ts';
import { bankOf, inBank, localEnd, sideOf } from '../layout.ts';
import { DISTRIBUTOR, HOUSING, PLUG } from '../stations.ts';
import { DISTRIBUTOR_DRIVE } from './bottom-end.ts';
import { withTheDistributor } from './placing.ts';

/** Along the shaft of the distributor, from the height of the crankshaft. */
const CAP = { foot: 170, top: 202, towers: 224, spread: 21 };

/** In degrees: where its teeth meet those of the crankshaft, whose first tooth points up. */
const MESHED = 20;

/** Drawn upright around its own axis: the gear that the crankshaft turns, the shaft, and the arm on top. */
export function distributorShaft(): Solid {
  const { teeth: [worm, wheel], radius, shaftRadius } = DISTRIBUTOR_DRIVE;
  const [, helix] = crossedHelices({ angle: Math.PI / 2, radii: [radius, shaftRadius], teeth: [worm, wheel] });
  const arm = hull(cylinderY(8, 182, 188), cylinderY(3, 182, 188, { z: 17 }));
  return union(
    gear({ teeth: wheel, radius: shaftRadius, helix }, -15, 15).rotate([0, 0, 90]).rotate([0, MESHED, 0]),
    cylinderY(8, -50, 40),
    cylinderY(13.3, 38, 64),
    cylinderY(6, 60, 176),
    finish('black-plastic', union(cylinderY(9, 174, 190), arm)),
    finish('brass', hull(cylinderY(1.5, 188, 190), cylinderY(1.5, 188, 190, { z: 18.5 }))),
  );
}

/** A light body held by one clamp, under a cap with five towers. What moves the spark forward is not drawn. */
export function distributor(): Solid {
  const { x, z, seat, stemRadius } = DISTRIBUTOR;
  const body = turnedY([
    [6.2, 66],
    [stemRadius, 66],
    [stemRadius, seat],
    [20, seat + 0.02],
    [20, seat + 8],
    [33, seat + 18],
    [34, CAP.foot],
    [31, CAP.foot],
    [30.5, seat + 22],
    [16, seat + 12],
    [6.2, seat + 12],
  ]);
  const clamp = finish('steel', hull(cylinderY(23, seat + 0.02, seat + 4), cylinderY(8, seat + 0.02, seat + 4, { x: 30 }))
    .subtract(cylinderY(19, seat - 1, seat + 5)));
  const cap = turnedY([
    [0, CAP.top],
    [29, CAP.top],
    [35, CAP.foot + 6],
    [35, CAP.foot + 0.1],
    [31, CAP.foot + 0.1],
    [31, CAP.foot + 8],
    [25, CAP.top - 6],
    [0, CAP.top - 6],
  ]);
  const towers = [[0, 0], ...towerDirections().map((angle) => [
    CAP.spread * Math.sin(angle),
    CAP.spread * Math.cos(angle),
  ])].map(([across = 0, ahead = 0]) => union(
    cylinderY(7, CAP.top - 7, CAP.towers - 8, { x: across, z: ahead }),
    finish('brass', cylinderY(2.4, CAP.top - 10, CAP.towers - 8.2, { x: across, z: ahead })),
  ));
  const clips = [-1, 1].map((side) => finish('steel', boxBetween([-5, 150, side * 36 - 1], [5, CAP.foot + 14, side * 36 + 1])));
  return withTheDistributor(union(body, clamp, finish('orange-plastic', union(cap, ...towers)), ...clips)
    .translate([x, 0, z]));
}

/** The arm passes in front of them in the order of the firing, a quarter of a turn apart. */
function towerDirections(): number[] {
  return firing.points.map(([, at]) => (-at / 720) * 2 * Math.PI);
}

/** The top of a tower, in the engine. */
function towerTop(index: number, above: number): Vector {
  const angle = towerDirections()[index];
  const [across, ahead] = angle === undefined ? [0, 0] : [CAP.spread * Math.sin(angle), CAP.spread * Math.cos(angle)];
  const [sine, cosine] = [Math.sin(DISTRIBUTOR.lean), Math.cos(DISTRIBUTOR.lean)];
  const [y, z] = [CAP.towers + above, DISTRIBUTOR.z + ahead];
  return [DISTRIBUTOR.x + across, y * cosine + z * sine, z * cosine - y * sine];
}

/** The terminal of the plug of a cylinder, or this far beyond it. */
function terminal(cylinder: number, beyond: number): Vector {
  const along = (67 + beyond) * Math.SQRT1_2;
  return inBank(bankOf(cylinder), [localEnd(cylinder) * PLUG.x, PLUG.y + along, PLUG.z + along]);
}

/** The intake comes down between the two plugs of a head: one lead passes beside it, the other over it. */
function roundTheIntake(x: number, side: number): Vector[] {
  if (x < 0) return [[-104, 122, 250 * side], [-98, 98, 282 * side], [-80, 84, 292 * side]];
  return [[-92, 182, 236 * side], [-54, 180, 280 * side], [0, 150, 298 * side], [44, 106, 298 * side]];
}

/** Around the fan housing, clear of the belt and of the generator. */
function leadPath(cylinder: number, index: number): Vector[] {
  const side = sideOf(bankOf(cylinder));
  const [x, y, z] = terminal(cylinder, 10);
  const low = index * 5;
  const across: Vector[] = side > 0
    ? [[-122, 262, -92], [-102, 196, -50], [-100, 136 + low, 0], [-100, 132 + low, 60], [-100, 132 + low, 170]]
    : [[-140, 250, -150], [-112, 190, -190], [-104, 150 + low, -200]];
  return [
    towerTop(index, -7.7),
    towerTop(index, 16),
    ...across,
    ...roundTheIntake(x, side),
    [x, y + 7, z + 9 * side],
    [x, y, z],
    terminal(cylinder, -14),
  ];
}

/** One for each plug, and one that brings the high voltage from the coil. */
export function ignitionLeads(): Solid {
  const lead = { radius: 3.6, steps: 44, sides: 8 };
  const wires = firing.points.map(([cylinder], index) => tube(leadPath(cylinder, index), lead));
  const boots = firing.points.map(([cylinder]) => tube([terminal(cylinder, -16), terminal(cylinder, 14)], {
    radius: 8,
    steps: 2,
    sides: 16,
  }));
  const towers = [...firing.points.keys(), firing.points.length];
  const caps = towers.map((index) => (
    tube([towerTop(index, -20), towerTop(index, 6)], { radius: 9, steps: 2, sides: 16 })));
  const [x, y, z] = COIL.at;
  const long = (COIL.length + 6) * Math.SQRT1_2;
  const fromCoil = tube([
    towerTop(firing.points.length, -7.7),
    towerTop(firing.points.length, 20),
    [-150, 330, -170],
    [x - 26, y + long + 40, z - long - 4],
    [x, y + long + 8, z - long - 8],
    [x, y + long - 10, z - long + 10],
  ], lead);
  const holes = union(
    ...firing.points.map(([cylinder]) => tube([terminal(cylinder, -40), terminal(cylinder, 0.5)], PLUG_END)),
    ...towers.map((index) => (
      tube([towerTop(index, -40), towerTop(index, -7.8)], { radius: 7.1, steps: 2, sides: 28 }))),
    onTheHousing(union(cylinderY(20.1, 0, COIL.length - 14), cylinderY(8, COIL.length - 15, COIL.length))),
  );
  return union(...wires, ...boots, ...caps, fromCoil).subtract(holes);
}

const PLUG_END = { radius: 5.8, steps: 2, sides: 28 };

/** Held by a clamp on the back of the fan housing, leaning as on the photos. */
const COIL = { at: [-HOUSING.half - 23, 262, -128], length: 118 } as const;

export function ignitionCoil(): Solid {
  const { length } = COIL;
  const can = turnedY([[0, 0], [17, 0], [20, 3], [20, length - 22], [19, length - 20], [0, length - 20]]);
  const head = finish('black-plastic', union(
    cylinderY(20, length - 21, length - 14),
    cylinderY(8, length - 15, length),
  ));
  const clamp = finish('steel', union(
    cylinderY(21.4, 40, 66).subtract(cylinderY(20, 39, 67)),
    boxBetween([17, 40, -34], [22.98, 66, 34]),
  ));
  return onTheHousing(union(can, head, clamp));
}

function onTheHousing(coil: Solid): Solid {
  return coil.rotate([-45, 0, 0]).translate([...COIL.at]);
}
