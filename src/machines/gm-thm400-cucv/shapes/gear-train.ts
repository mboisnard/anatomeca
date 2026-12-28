import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { cylinderX, plateX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { ringWheel, splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { packs, pistonFace, sets, wheels } from '../layout.ts';
import { along, pointAt, radiusAt } from '../section.ts';
import { CASE_TONGUES, RACE_TEETH, SLOTS_END, tongued } from './plates.ts';
import { JOINTS } from './shafts.ts';
import { bush, socket, turned } from './turned.ts';

const PIN = 4.6;
const NEEDLE = 0.75;
const PLANETS = facts.planets.value;
/** The planets turn between the two sides of their carrier. */
const WIDTH = 17.6;

/** A planet on its needles, drawn around its own axis, with a steel washer then a bronze one at each end. */
export function planet(): Solid {
  const half = WIDTH / 2;
  const bore = PIN + 2 * NEEDLE + 0.1;
  const wheel = toothedWheel(wheels.planet, [-half, half], { plane: 0 }).subtract(cylinderX(bore, -half - 1, half + 1));
  const needles = finish('polished-steel', around(
    facts.planetNeedles.value,
    cylinderX(NEEDLE, 0.6 - half, half - 0.6, { y: PIN + NEEDLE + 0.05 }),
  ));
  const washers = [-1, 1].flatMap((side) => {
    const [steel, bronze] = [half + 0.35, half + 1].map((middle) => side * middle);
    return [
      finish('brass', ring(11, PIN + 0.2, (bronze ?? 0) - 0.3, (bronze ?? 0) + 0.3)),
      ring(11, PIN + 0.2, (steel ?? 0) - 0.3, (steel ?? 0) + 0.3),
    ];
  });
  return union(wheel, needles, ...washers);
}

/** What joins the two sides of a carrier, between its planets, and the pins of the planets. */
function cage(middle: number, [from, to]: readonly [number, number], bore: number): Solid {
  const away = facts.planetDistance.value;
  const blank = ring(radiusAt(787), radiusAt(bore), along(from), along(to));
  const [left, right] = [middle - WIDTH / 2 - 1.5, middle + WIDTH / 2 + 1.5];
  const windows = around(PLANETS, cylinderX(wheels.planet.radius + 2, left, right, { y: away }));
  const pins = around(PLANETS, cylinderX(PIN, along(from) + 0.6, along(to) - 0.6, { y: away }));
  return union(blank.subtract(windows), finish('polished-steel', pins));
}

const ROLLERS = 18;

/** The rollers of a one-way clutch, and the cage that keeps them apart. */
function rollers(radius: number, away: number, [from, to]: readonly [number, number]): Solid {
  const roller = finish('polished-steel', cylinderX(radius, from, to, { y: away }));
  const bars = ring(away + 0.7, away - 0.7, from + 0.8, to - 0.8);
  const pockets = around(ROLLERS, cylinderX(radius + 0.4, from - 1, to + 1, { y: away }));
  return union(around(ROLLERS, roller), bars.subtract(pockets));
}

/** Around the hub of the direct housing. */
export function intermediateRollers(): Solid {
  return rollers(3.82, radiusAt(815.5), [along(2078), along(2168)]);
}

/** Between the centre support and the reaction carrier. */
export function lowRollers(): Solid {
  return rollers(4.53, radiusAt(745), [along(2436), along(2520)]);
}

/** Its teeth carry the faced plates of the intermediate clutch. */
export function intermediateRace(): Solid {
  const [from, to] = [along(2072), along(2184)];
  return union(cylinderX(RACE_TEETH.foot, from, to), splines(RACE_TEETH, from, to))
    .subtract(cylinderX(radiusAt(791), from - 1, to + 1));
}

/** Rings in the grooves of the support: the oil goes to the direct clutch without a leak. */
const SEALS = [1950, 2010, 2100, 2160];

/** Held by the case. It carries the piston of the intermediate clutch and the inside of the low one-way clutch. */
export function centreSupport(): Solid {
  const body = turned([
    [1926, 934],
    [2212, 934],
    [2234, 905],
    [2222, 850],
    [2320, 842],
    [2356, 808],
    [2356, 710],
    [2306, 646],
    [2229, 646],
    [2229, 572],
    [2404, 572],
    [2404, 602],
    [2374, 640],
    [2388, 690],
    [2388, 746],
    [2428, 750],
    [2428, 880],
    [2440, 926],
    [2600, 926],
    [2600, 976],
    [1926, 976],
  ]);
  const rim = tongued(CASE_TONGUES, along(2229), along(SLOTS_END)).subtract(cylinderX(radiusAt(580), -500, 500));
  const grooves = SEALS.map((x) => ring(50, radiusAt(946), along(x - 6), along(x + 6)));
  const seals = SEALS.map((x) => ring(radiusAt(926.5), radiusAt(946), along(x - 5), along(x + 6)));
  const race = finish('polished-steel', ring(radiusAt(774), radiusAt(872), along(2428), along(2531)));
  const heads = around(6, cylinderX(3.6, along(2531), along(2556), { y: radiusAt(824) }));
  const seat = union(
    ring(radiusAt(716), radiusAt(848), along(2210), along(2219)),
    ring(radiusAt(838), radiusAt(856), along(2210), along(2240)),
  );
  return union(body, rim, race, finish('steel', heads), finish('polished-steel', seat)).subtract(union(...grooves))
    .add(union(finish('polished-steel', union(...seals)), bush([radiusAt(976), JOINTS.sunGear.foot + 0.1], 1940, 2070)));
}

/** Drawn at rest: the oil pushes it towards the engine. */
export function intermediatePiston(): Solid {
  const face = pointAt(pistonFace(packs.intermediate, 0));
  return turned([
    [face, 608],
    [2220, 608],
    [2220, 655],
    [2300, 655],
    [2349, 716],
    [2349, 801],
    [2310, 806],
    [2310, 832],
    [2256, 832],
    [2256, 800],
    [2333, 790],
    [2333, 726],
    [2274, 726],
    [2274, 702],
    [2234, 698],
    [face, 690],
  ]);
}

/** The front carrier: the rear band squeezes its drum. */
export function reactionCarrier(): Solid {
  const shell = turned([
    [2398, 638],
    [2742, 638],
    [2742, 672],
    [2624, 672],
    [2612, 692],
    [2612, 924],
    [2448, 924],
    [2448, 888],
    [2574, 888],
    [2574, 796],
    [2533, 746],
    [2533, 716],
    [2426, 716],
    [2426, 690],
    [2398, 664],
  ]);
  return union(shell, cage(sets.front, [2590, 2778], 920));
}

const PARKING = { count: 26, foot: radiusAt(676), top: radiusAt(640), width: 9 };

/** The front ring wheel is cut inside its front end. It carries the rear planets, and leads to the output shaft. */
export function outputCarrier(): Solid {
  const shell = turned([
    [2616, 700],
    [2720, 700],
    [2850, 674],
    [3000, 674],
    [3060, 642],
    [3114, 642],
    [3135, 660],
    [3135, 706],
    [2846, 706],
    [2836, 720],
    [2836, 784],
    [2850, 792],
    [2850, 922],
    [2803, 922],
    [2803, 796],
    [2792, 760],
    [2760, 740],
    [2616, 740],
  ]);
  const front = ring(radiusAt(730), 40, along(2616), along(2752))
    .subtract(ringWheel(wheels.ring, along(2590), sets.front * 2 - along(2590)));
  const lugs = splines(PARKING, along(2855), along(2935)).subtract(cylinderX(radiusAt(690), -500, 500));
  const snap = finish('polished-steel', ring(radiusAt(702), radiusAt(738), along(3103), along(3114)));
  return union(shell, front, cage(sets.rear, [2806, 3018], 922), lugs, snap)
    .subtract(socket({ ...JOINTS.outputCarrier }, along(3041), along(3099)));
}

/** The rear ring wheel, at the end of the main shaft. */
export function rearRing(): Solid {
  const body = turned([
    [2856, 716],
    [3030, 716],
    [3066, 786],
    [3066, 955],
    [3078, 988],
    [3196, 988],
    [3196, 1040],
    [3012, 1040],
    [3012, 1002],
    [3034, 950],
    [3034, 796],
    [3008, 748],
    [2990, 735],
    [2856, 735],
  ]);
  const teeth = ring(radiusAt(730), 40, along(2856), along(2992))
    .subtract(ringWheel(wheels.ring, along(2830), sets.rear * 2 - along(2830)));
  return union(body, teeth).subtract(socket(JOINTS.mainShaft, along(3000), along(3220)));
}

/** A steel strip with its lining inside, and an ear at each end of the gap. */
interface Band {
  outside: number;
  inside: number;
  from: number;
  to: number;
}

function band({ outside, inside, from, to }: Band): Solid {
  const lining = finish('gasket', ring(inside + 1, inside, from, to));
  const gap: SidePoint[] = [[0, 0], [-120, -9], [-120, 9]];
  const middle = (from + to) / 2;
  const ears = [-1, 1].map((side) => plateX([
    [-outside + 1.6, side * 10.5],
    [-outside - 6, side * 10.5],
    [-outside - 6, side * 16],
    [-outside + 3.6, side * 22],
  ], middle - 9, middle + 9));
  const strip = union(ring(outside, inside + 0.9, from, to), lining);
  return strip.subtract(plateX(gap, from - 1, to + 1)).add(union(...ears));
}

/** Rubs on the direct housing. */
export function frontBand(): Solid {
  return band({ outside: radiusAt(540), inside: radiusAt(557), from: along(1795), to: along(1955) });
}

/** Rubs on the front carrier. */
export function rearBand(): Solid {
  return band({ outside: radiusAt(606), inside: radiusAt(633), from: along(2412), to: along(2732) });
}
