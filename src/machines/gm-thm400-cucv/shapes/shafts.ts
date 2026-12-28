import { finish } from '../../../modelling/finish.ts';
import { around, ring } from '../../../modelling/round.ts';
import { cylinderX, union, type Solid } from '../../../modelling/solid.ts';
import { splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { governor, sets, wheels } from '../layout.ts';
import { along, radiusAt } from '../section.ts';
import { bush, socket, turned, type Joint } from './turned.ts';

/** Teeth that join two parts. Their number is ours: the drawings only show where they are. */
export const JOINTS = {
  turbine: { count: 30, foot: 14.3, top: 15.3, width: 1.5 },
  forwardHousing: { count: 30, foot: 14.3, top: 15.3, width: 1.5 },
  mainShaft: { count: 26, foot: 12.6, top: 13.6, width: 1.5 },
  directHousing: { count: 34, foot: 17.9, top: 18.9, width: 1.6 },
  sunGear: { count: 34, foot: 17.9, top: 18.9, width: 1.6 },
  outputCarrier: { count: 60, foot: 61.4, top: 63, width: 3 },
  outputEnd: { count: 32, foot: 17.6, top: 18.9, width: 1.8 },
} as const satisfies Record<string, Joint>;

export function turbineShaft(): Solid {
  const body = turned([
    [118, 1009],
    [1584, 1009],
    [1584, 1062],
    [1370, 1062],
    [1370, 1104],
    [580, 1104],
    [580, 1055],
    [118, 1055],
  ]).subtract(cylinderX(16, along(110), along(292)).add(cylinderX(16, along(1430), along(1590))));
  const hollow = cylinderX(radiusAt(1058), along(100), along(575))
    .add(cylinderX(radiusAt(1062), along(1370), along(1600)));
  return union(
    body,
    splines(JOINTS.turbine, along(118), along(292)),
    splines(JOINTS.forwardHousing, along(1430), along(1584)),
  ).subtract(hollow);
}

export function mainShaft(): Solid {
  const bore = cylinderX(radiusAt(1066), along(1500), along(3300));
  return union(
    cylinderX(JOINTS.mainShaft.foot, along(1626), along(3208)),
    splines(JOINTS.mainShaft, along(1630), along(1782)),
    splines(JOINTS.mainShaft, along(3012), along(3196)),
  ).subtract(bore);
}

export function sunShaft(): Solid {
  const [from, to] = [along(1797), along(2925)];
  const body = cylinderX(JOINTS.directHousing.foot, from, to);
  const bore = radiusAt(1010);
  const bushes = [[1800, 1870], [2850, 2920]].map(([start = 0, end = 0]) => (
    bush([bore, JOINTS.mainShaft.foot + 0.1], start, end)));
  return union(
    body,
    splines(JOINTS.directHousing, from, along(1900)),
    splines(JOINTS.sunGear, along(2612), to),
  ).subtract(cylinderX(bore, from - 1, to + 1)).add(union(...bushes));
}

/** Both sun wheels in one piece, and the groove that parts their teeth. */
export function sunGear(): Solid {
  const blank = turned([
    [2616, 900],
    [2744, 900],
    [2752, 962],
    [2842, 962],
    [2854, 900],
    [2976, 900],
    [2976, 1000],
    [2616, 1000],
  ]);
  const teeth = union(
    toothedWheel(wheels.sun, [along(2616), along(2746)], { plane: sets.front }),
    toothedWheel(wheels.sun, [along(2852), along(2976)], { plane: sets.rear }),
    cylinderX(radiusAt(962), along(2740), along(2860)),
  );
  return teeth.intersect(blank).subtract(socket(JOINTS.sunGear, along(2600), along(2990)));
}

/** Splined in the rim of the output carrier. Its worm turns the governor. */
export function outputShaft(): Solid {
  const flange = turned([
    [3048, 715],
    [3098, 715],
    [3108, 782],
    [3120, 810],
    [3120, 905],
    [3128, 948],
    [3290, 948],
    [3300, 968],
    [3430, 968],
    [3500, 984],
    [3800, 984],
    [3800, 1104],
    [3214, 1104],
    [3214, 1000],
    [3204, 978],
    [3086, 978],
    [3086, 800],
    [3078, 772],
    [3048, 735],
  ]);
  const windows = around(6, cylinderX(5, along(3050), along(3140), { y: radiusAt(860) }));
  const worm = toothedWheel(governor.drive, [along(3305), along(3425)]);
  return union(
    flange.subtract(windows),
    splines(JOINTS.outputCarrier, along(3050), along(3096)).subtract(cylinderX(radiusAt(740), -1000, 1000)),
    worm,
    splines(JOINTS.outputEnd, along(3520), along(3790)),
  ).subtract(cylinderX(radiusAt(1070), along(3210), along(3900)))
    .add(bush([radiusAt(978), radiusAt(987)], 3095, 3190));
}

/** Pressed in the cover of the oil pump, it never turns. The stator leans on its race when it holds. */
export function statorShaft(): Solid {
  const tube = turned([
    [382, 975],
    [402, 975],
    [402, 960],
    [562, 960],
    [562, 966],
    [596, 972],
    [622, 985],
    [690, 985],
    [710, 970],
    [800, 970],
    [820, 985],
    [1400, 985],
    [1400, 1000],
    [382, 1000],
  ]);
  const race = finish('polished-steel', ring(radiusAt(912), radiusAt(964), along(404), along(560)));
  const bushes = [[600, 690], [1310, 1398]].map(([from = 0, to = 0]) => (
    bush([radiusAt(1000), radiusAt(1008.4)], from, to)));
  return union(tube, race, ...bushes);
}
