import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  drilled,
  hull,
  plateX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { BANKS, CYLINDERS, cylinderPosition, ENDS, lobePosition, VALVE_KINDS } from '../layout.ts';
import {
  DRILLING,
  FROM_THE_COOLER,
  GALLERY,
  RETURN,
  SUCTION_IN_THE_CASE,
  TO_THE_BEARINGS,
  TO_THE_CAMSHAFT,
  TO_THE_COOLER,
  TO_THE_SUMP,
} from '../oil-ways.ts';
import {
  CAMSHAFT_JOURNAL_RADIUS,
  CAMSHAFT_Y,
  COOLER,
  CYLINDER_SEAT,
  DISTRIBUTOR,
  END_BEARING,
  FILLER,
  FRONT_SEAL,
  FUEL_PUMP,
  MAINS,
  PUMP,
  SHELL_RADIUS,
  SPIGOT_RADIUS,
  STAND,
  STRAINER,
  STUD,
  SUMP,
} from '../stations.ts';
import { ofCylinder, onSide, withTheDistributor } from './placing.ts';
import { TAPPET, tubeHole } from './pushrod-line.ts';

/** Along the engine: the wall behind the gears, the last one, and the face that meets the gearbox. */
const REAR = { outside: -192, gears: -147 };
const FRONT = { wall: 122, face: 133 };
/** What the rods and their bolts need to turn. */
const SWING = 84;
/** Between the cheeks of the crankshaft and the walls that hold it. */
const PLAY = 0.3;

/** Two halves of light alloy, joined on the middle of the engine. Each holds its two cylinders. */
export function rightCrankcase(): Solid {
  return whole().intersect(boxBetween([-300, -300, 0.02], [300, 300, 300]));
}

export function leftCrankcase(): Solid {
  return whole().intersect(boxBetween([-300, -300, -300], [300, 300, -0.02]));
}

let cast: Solid | undefined;

function whole(): Solid {
  cast ??= outside().subtract(inside()).add(tappetWalls()).subtract(union(bores(), shafts(), oilWays()));
  return cast;
}

/** Both sides are alike: half an outline is enough. */
function mirrored(half: readonly SidePoint[]): SidePoint[] {
  return [...half, ...half.toReversed().map(([z, y]): SidePoint => [-z, y])];
}

function outside(): Solid {
  const body = plateX(mirrored([
    [0, 96],
    [50, 96],
    [88, 72],
    [CYLINDER_SEAT, 56],
    [CYLINDER_SEAT, -56],
    [93, -70],
    [93, -106],
    [104, -113],
    [115, -121],
    [SUMP.halfWidth, -132],
    [SUMP.halfWidth, SUMP.bottom + 14],
    [SUMP.halfWidth - 4, SUMP.bottom + 4],
    [SUMP.halfWidth - 14, SUMP.bottom],
    [0, SUMP.bottom],
  ]), -150, FRONT.wall);
  const tail = plateX(mirrored([
    [0, 80],
    [34, 80],
    [64, 60],
    [70, 10],
    [94, -40],
    [94, -150],
    [62, -166],
    [0, -166],
  ]), REAR.outside, -148);
  const pads = union(
    withTheDistributor(cylinderY(24, 40, DISTRIBUTOR.seat, DISTRIBUTOR)),
    boxBetween([FUEL_PUMP.x - 20, 60, FUEL_PUMP.z - 34], [FUEL_PUMP.x + 20, FUEL_PUMP.foot, FUEL_PUMP.z + 20]),
    hull(
      boxBetween([STAND.from, STAND.foot - 8, STAND.inner], [STAND.to, STAND.foot, STAND.outer]),
      boxBetween([STAND.from + 4, 30, 20], [STAND.to, 32, 66]),
    ),
    hull(
      boxBetween([COOLER.from, COOLER.foot - 8, -98], [COOLER.to, COOLER.foot, -50]),
      boxBetween([COOLER.from - 8, 58, -80], [COOLER.to + 4, 60, -40]),
    ),
  );
  return union(body, tail, pads, bellFlange(), ribs());
}

/** What the gearbox is bolted to: a plate that leaves room for the cylinders on both sides. */
function bellFlange(): Solid {
  const outline = mirrored([
    [0, 124],
    [48, 120],
    [92, 98],
    [104, 84],
    [100, 66],
    [100, -66],
    [112, -78],
    [106, -106],
    [70, -122],
    [0, -124],
  ]);
  const bolts = BANKS.map((bank) => onSide(bank, union(
    cylinderX(5.2, 100, 140, { y: 84, z: 92 }),
    cylinderX(5.2, 100, 140, { y: -92, z: 104 }),
  )));
  return plateX(outline, FRONT.wall - 1, FRONT.face).subtract(union(...bolts));
}

/** They cool the oil from below. */
function ribs(): Solid {
  const all = Array.from({ length: 19 }, (_, i) => {
    const z = (i - 9) * 12;
    return boxBetween([-146, SUMP.bottom - 7, z - 2.2], [FRONT.wall - 6, SUMP.bottom + 1, z + 2.2]);
  });
  return union(...all).subtract(cylinderY(STRAINER.radius + 6, SUMP.bottom - 9, SUMP.bottom, { x: STRAINER.x }));
}

function inside(): Solid {
  const bays = [
    [MAINS.middle[1] - PLAY, MAINS.front[0] + PLAY],
    [MAINS.rear[1] - PLAY, MAINS.middle[0] + PLAY],
  ].map(([from = 0, to = 0]) => union(
    cylinderX(SWING, from, to),
    boxBetween([from, -124, -TAPPET.guide.from], [to, -40, TAPPET.guide.from]),
  ));
  const gears = union(
    cylinderX(SWING, REAR.gears, MAINS.rear[0] - 1),
    cylinderX(71, REAR.gears, MAINS.rear[0] - 1, { y: CAMSHAFT_Y }),
  );
  const side = SUMP.halfWidth - 7;
  const sump = plateX(
    mirrored([[0, -123], [94, -123], [side, -136], [side, SUMP.floor + 8], [side - 8, SUMP.floor], [0, SUMP.floor]]),
    REAR.gears,
    FRONT.wall - 8,
  );
  // Where the shaft of the distributor meets its gear on the crankshaft
  const spiralGears = union(
    cylinderX(34, END_BEARING[1] + 1, REAR.gears + 1),
    withTheDistributor(union(cylinderY(16.5, -40, 50, DISTRIBUTOR), cylinderY(8.1, -52, 0, DISTRIBUTOR))),
  );
  return union(...bays, gears, sump, spiralGears);
}

/** The tappets slide in the light alloy itself, in a wall between the camshaft and the outside. */
function tappetWalls(): Solid {
  const { from: near, to: far } = TAPPET.guide;
  return union(...BANKS.flatMap((bank) => (
    [[MAINS.middle[1], MAINS.front[0]], [MAINS.rear[1], MAINS.middle[0]]].map(([from = 0, to = 0]) => (
      onSide(bank, boxBetween([from, -114, near], [to, -84, far])))))));
}

function bores(): Solid {
  const cylinders = CYLINDERS.map((cylinder) => {
    const studs = [-1, 1].flatMap((along) => [-1, 1].map((up) => (
      cylinderZ(STUD.radius, CYLINDER_SEAT - 14, CYLINDER_SEAT + 1, { x: along * STUD.along, y: up * STUD.up }))));
    const hole = union(cylinderZ(SPIGOT_RADIUS.foot + 0.1, 50, CYLINDER_SEAT + 1), ...studs);
    return ofCylinder(cylinder, hole).translate([cylinderPosition(cylinder), 0, 0]);
  });
  const tappets = BANKS.flatMap((bank) => VALVE_KINDS.flatMap((kind) => ENDS.map((end) => {
    const { from, to } = TAPPET.guide;
    const guide = cylinderZ(TAPPET.radius + 0.1, from - 1, to + 1).translate([0, CAMSHAFT_Y, 0]);
    return onSide(bank, union(guide, tubeHole())).translate([lobePosition(kind, end), 0, 0]);
  })));
  const strainer = cylinderY(STRAINER.radius - 9, SUMP.bottom - 9, SUMP.floor + 1, { x: STRAINER.x });
  const filler = cylinderY(FILLER.radius, 50, STAND.foot + 1, FILLER);
  return union(...cylinders, ...tappets, strainer, filler);
}

function shafts(): Solid {
  return union(
    ...Object.values(MAINS).map(([from, to]) => cylinderX(SHELL_RADIUS.main, from - 1.5, to + 1.5)),
    cylinderX(SHELL_RADIUS.end, END_BEARING[0], END_BEARING[1] + 2),
    cylinderX(FRONT_SEAL.outer, FRONT_SEAL.from, FRONT.face + 1),
    // Behind the small bearing passes the hub of the pulley
    cylinderX(23.4, REAR.outside - 1, END_BEARING[0] + 1),
    cylinderX(CAMSHAFT_JOURNAL_RADIUS + 0.1, -150, 112, { y: CAMSHAFT_Y }),
    cylinderX(PUMP.bodyRadius, REAR.outside - 1, PUMP.to, { y: PUMP.y }),
    withTheDistributor(cylinderY(DISTRIBUTOR.stemRadius + 0.1, 48, DISTRIBUTOR.seat + 1, DISTRIBUTOR)),
  );
}

function oilWays(): Solid {
  const ways = [TO_THE_COOLER, FROM_THE_COOLER, GALLERY, ...TO_THE_BEARINGS, ...TO_THE_CAMSHAFT];
  return union(
    ...ways.map((way) => tube(way, { radius: DRILLING, steps: way.length * 6, sides: 14 })),
    ...TO_THE_SUMP.map((way) => drilled(way, RETURN.radius)),
    tube(SUCTION_IN_THE_CASE, { radius: 7, steps: 16, sides: 16 }),
  );
}
