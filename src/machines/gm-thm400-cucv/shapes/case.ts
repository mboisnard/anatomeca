import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  plateX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { controls, governor } from '../layout.ts';
import { along, radiusAt, type DrawnPoint } from '../section.ts';
import { CEILING } from './controls.ts';
import { PUMP_BOLTS } from './oil-pump.ts';
import { panBolts, panOutline } from './pan.ts';
import { CASE_TONGUES, SLOTS_END, tongued } from './plates.ts';
import { bush, plateY, turned } from './turned.ts';

const { joint, servo, modulator } = controls;
/** Where the bell stops above the ground. */
const BELL_END = -124;
/** Where the bell closes again behind the converter. */
const COVER_END = 1010;

/** The outside of the case, from the bell around the converter to the wall that holds the output shaft. */
const OUTSIDE: readonly DrawnPoint[] = [
  [60, -70],
  [380, -62],
  [520, 0],
  [600, 30],
  [650, 45],
  [760, 110],
  [830, 157],
  [1000, 262],
  [1100, 345],
  [1160, 380],
  [1235, 386],
  [1262, 405],
  [1280, 432],
  [1400, 468],
  [1500, 487],
  [1750, 492],
  [2310, 512],
  [2500, 563],
  [2660, 565],
  [3560, 606],
];
/** What the moving parts fill, with the wall at the back. */
const REAR: readonly DrawnPoint[] = [
  [3560, 740],
  [3310, 752],
  [3270, 790],
  [3205, 872],
  [3222, 905],
  [3258, 906],
  [3258, 936],
  [3150, 936],
  [3150, 782],
  [3166, 766],
  [3240, 765],
  [3300, 730],
  [3535, 716],
];
const INSIDE: readonly DrawnPoint[] = [
  [3535, 632],
  [2660, 590],
  [2404, 588],
  [2404, 566],
  [2012, 566],
  [2012, 530],
  [1970, 526],
  [1480, 508],
  [1370, 488],
  [1104, 488],
  [1104, 373],
  [1046, 373],
  [1046, 335],
  [1010, 303],
  [830, 190],
  [760, 145],
  [640, 78],
  [590, 62],
  [500, 25],
  [380, -32],
  [60, -32],
];

/** The face against the engine, seen from it: bolts at its corners, and an open bottom that a sheet cover closes. */
const ENGINE_BOLTS: readonly SidePoint[] = [80, 186, 192, 192].flatMap((left, i): SidePoint[] => {
  const up = [190, 74, 2, -72][i] ?? 0;
  return [[left, up], [-left, up]];
});
const ENGINE_FACE: readonly SidePoint[] = [
  [-84, 194],
  [84, 194],
  [191, 76],
  [197, 2],
  [197, BELL_END],
  [-197, BELL_END],
  [-197, 2],
  [-191, 76],
];
/** The side walls of the case, from half its height down to the oil pan. */
const WALLS: readonly SidePoint[] = [
  [-86, 6],
  [-108, joint + 14],
  [-108, joint],
  [108, joint],
  [108, joint + 14],
  [86, 6],
];
/** Around the output, for what takes the torque further. */
const OUTPUT_BOLTS = { count: 6, away: 84 };

/** All that is inside the case, to empty what is added around it. */
function room(): Solid {
  return turned([[60, 1104], [3535, 1104], ...INSIDE]);
}

/** Its bottom is open, below the converter. */
function bell(): Solid {
  const [front, back] = [along(60), along(124)];
  const bosses = ENGINE_BOLTS.map(([z, y]) => cylinderX(11, front, back + 5, { y, z }));
  const under = boxBetween([front - 1, -300, -300], [along(COVER_END), BELL_END, 300]);
  return union(turned([...OUTSIDE, ...REAR, ...INSIDE]), plateX(ENGINE_FACE, front, back), ...bosses).subtract(under);
}

/** Of the engine face, of the output and of the middle, as the Army draws them. */
function flanges(): Solid {
  const { count, away } = OUTPUT_BOLTS;
  const [from, to] = [along(3500), along(3560)];
  return union(
    ring(radiusAt(490), 80, along(2030), along(2300)),
    ring(81, radiusAt(716), from, to),
    around(count, cylinderX(8, from, to, { y: away }), 30).subtract(cylinderX(78, from - 1, to + 1)),
    boxBetween([along(1500), -2, -97.5], [along(2290), 3, 97.5]),
  );
}

export function gearboxCase(): Solid {
  const skirt = union(
    plateX(WALLS, along(1240), along(3000)).intersect(plateY(panOutline(4), joint - 1, 20)),
    plateY(panOutline(12), joint, joint + 8),
    ...panBolts().map((bolt) => cylinderY(6.5, joint, joint + 18, bolt)),
  ).subtract(plateY(panOutline(-2), joint - 1, CEILING));
  const pockets = union(
    boxBetween([servo.x - 25, joint, -108], [servo.x + 25, 26, -56]),
    boxBetween([FRONT_BAND - 18, -32, -104], [FRONT_BAND + 18, 32, -56]),
  );
  const servoBoss = cylinderY(23.4, joint, -88, servo);
  const governorBoss = cylinderZ(25, -119, -56, governor);
  const mount = cylinderZ(10, -112, -80, { x: modulator.x, y: modulator.y });

  const solid = union(
    union(bell(), flanges(), skirt, pockets, servoBoss, governorBoss, mount)
      .subtract(room().subtract(turned([[3140, 1104], [3140, 760], [3600, 700], [3600, 1104]]))),
    turned([...REAR, [3535, 632], [3560, 630]]),
    bush([radiusAt(936), radiusAt(947.4)], 3152, 3256),
  );
  const slots = tongued(CASE_TONGUES, along(2012), along(SLOTS_END + 3), 0.5)
    .add(union(...RINGS.map(([from, to]) => cylinderX(88.6, along(from), along(to)))));
  const bandWay = union(
    boxBetween([servo.x - 19, -88, -102], [servo.x + 19, 20, -50]),
    boxBetween([FRONT_BAND - 13, -26, -99], [FRONT_BAND + 13, 26, -50]),
    cylinderY(19.9, joint - 1, joint + 20, servo),
    cylinderY(4.2, -100, -20, servo),
  );
  const governorWay = union(cylinderZ(9.4, -120, -12, governor), cylinderZ(19.4, -130, -76, governor));
  const holes = union(
    cylinderZ(6.3, -120, -88, modulator),
    ...ENGINE_BOLTS.map(([z, y]) => cylinderX(5.5, along(40), along(180), { y, z })),
    around(OUTPUT_BOLTS.count, cylinderX(4.3, along(3480), along(3580), { y: OUTPUT_BOLTS.away }), 30),
    around(PUMP_BOLTS.count, cylinderX(4.1, along(1040), along(1222), { y: PUMP_BOLTS.away })),
    ...panBolts().map((bolt) => cylinderY(2.4, joint - 1, joint + 8, bolt)),
  );
  return solid.subtract(union(slots, bandWay, governorWay, holes));
}

/** The middle of the front band: its ears need room too. */
const FRONT_BAND = along(1875);
const RINGS = [[2034, 2044], [2219, 2229]] as const;

/** Holds the thick plate and the centre support, each against its shoulder. */
export function caseRings(): Solid {
  return union(...RINGS.map(([from, to]) => ring(88.2, 82.5, along(from), along(to))));
}

/** A pressed sheet under the converter, bolted to the edge of the bell. */
export function bellCover(): Solid {
  const [front, back] = [along(60), along(COVER_END)];
  const sheet = 1.6;
  const inner = COVER.toReversed().map(([x, y]): DrawnPoint => [x, y + 10]);
  const outer = COVER.map(([x, y]): DrawnPoint => [x, y - 60]);
  const shell = turned([...COVER, ...inner]).intersect(boxBetween([front, -300, -300], [back, BELL_END, 300]));
  const edge = turned([...outer, ...inner])
    .intersect(boxBetween([front, BELL_END - sheet, -300], [back, BELL_END, 300]));
  const bolts = COVER_BOLTS.flatMap(([x, z]) => [-z, z].map((side) => (
    cylinderY(5.6, BELL_END - 5, BELL_END - sheet, { x, z: side }))));
  return union(shell, edge, finish('steel', union(...bolts)));
}

/** The outside of the bell, that the sheet goes on with. */
const COVER = OUTSIDE.filter(([x]) => x <= 1100);
const COVER_BOLTS = [[along(180), 143], [along(420), 133], [along(640), 108]] as const;
