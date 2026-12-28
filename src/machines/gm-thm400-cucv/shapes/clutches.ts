import { finish } from '../../../modelling/finish.ts';
import { ring } from '../../../modelling/round.ts';
import { cylinderX, union, type Solid } from '../../../modelling/solid.ts';
import { splines } from '../../../modelling/toothed-wheel.ts';
import { packs, pistonFace, springs } from '../layout.ts';
import { along, pointAt, radiusAt } from '../section.ts';
import { DRUM_TONGUES, HUB_TEETH, tongued } from './plates.ts';
import { JOINTS } from './shafts.ts';
import { coilX, socket, turned } from './turned.ts';

/** Snap rings hold what is stacked in a housing. */
function snapRing(from: number, to: number): Solid {
  return finish('polished-steel', ring(80.2, 76.6, along(from), along(to)));
}

/** In the rim of a housing, for the tongues of its steel plates. The hub in the middle stays. */
function slots(from: number, to: number): Solid {
  return tongued(DRUM_TONGUES, along(from), along(to), 0.4).subtract(cylinderX(75, along(from) - 1, along(to) + 1));
}

/** Presses the springs of a piston against the hub of its housing, held by a ring in a groove. */
function springSeat(from: number, to: number, foot: readonly [number, number]): Solid {
  return finish('polished-steel', union(
    ring(radiusAt(804), radiusAt(908), along(from), along(to)),
    ring(radiusAt(900), radiusAt(952), along(foot[0]), along(foot[1])),
  ));
}

/** Pressed on the turbine shaft. Its piston runs on the two steps of its hub. */
export function forwardHousing(): Solid {
  const drum = turned([
    [1300, 600],
    [1326, 558],
    [1650, 558],
    [1650, 612],
    [1432, 612],
    [1432, 619],
    [1347, 622],
    [1347, 850],
    [1396, 850],
    [1396, 885],
    [1463, 885],
    [1463, 942],
    [1590, 946],
    [1625, 950],
    [1625, 1016],
    [1431, 1016],
    [1431, 914],
    [1282, 914],
    [1282, 872],
    [1300, 868],
  ]);
  const housing = drum
    .subtract(slots(1432, 1700))
    .subtract(socket(JOINTS.forwardHousing, along(1415), along(1640)));
  return union(housing, springSeat(1622, 1631, [1600, 1631]), snapRing(1634, 1643));
}

/** The oil pushes it against the plates. It is drawn at rest. */
export function forwardPiston(): Solid {
  const face = pointAt(pistonFace(packs.forward, 0));
  return turned([
    [1358, 628],
    [1421, 628],
    [1421, 640],
    [face, 640],
    [face, 704],
    [1421, 704],
    [1421, 718],
    [1386, 718],
    [1386, 775],
    [1488, 776],
    [1488, 936],
    [1467, 936],
    [1467, 846],
    [1358, 846],
  ]);
}

/** Takes the torque out of the forward clutch, to the main shaft. */
export function forwardHub(): Solid {
  const body = turned([
    [1432, 750],
    [1604, 750],
    [1640, 766],
    [1680, 800],
    [1680, 940],
    [1689, 972],
    [1780, 980],
    [1780, 1030],
    [1642, 1030],
    [1636, 985],
    [1649, 940],
    [1649, 806],
    [1600, 769],
    [1432, 769],
  ]);
  return union(body, splines(HUB_TEETH, along(1432), along(1590)).subtract(cylinderX(radiusAt(760), -500, 500)))
    .subtract(socket(JOINTS.mainShaft, along(1600), along(1800)));
}

/** Turns with the forward housing, and closes it: the forward plates are pressed against it. */
export function directHub(): Solid {
  const arm = turned([
    [1594.1, 650],
    [1630, 650],
    [1630, 700],
    [1692, 762],
    [1716, 750],
    [1886, 750],
    [1886, 769],
    [1740, 769],
    [1728, 784],
    [1694, 784],
    [1612, 729],
    [1594.1, 724],
  ]);
  const rim = tongued({ ...DRUM_TONGUES, body: 76.6 }, along(1594.1), along(1630), 0.2)
    .subtract(cylinderX(radiusAt(660), -500, 500));
  const teeth = splines(HUB_TEETH, along(1724), along(1886)).subtract(cylinderX(radiusAt(760), -500, 500));
  return union(arm, rim, teeth);
}

/** Splined to the sun gear shaft. The front band goes around it, the intermediate one-way clutch around its hub. */
export function directHousing(): Solid {
  const drum = turned([
    [1662, 562],
    [1984, 562],
    [2014, 606],
    [2014, 716],
    [2060, 786],
    [2070, 840],
    [2182, 840],
    [2182, 892],
    [2203, 896],
    [2203, 926],
    [1920, 926],
    [1908, 942],
    [1908, 1000],
    [1795, 1000],
    [1795, 974],
    [1712, 974],
    [1712, 950],
    [1857, 944],
    [1857, 800],
    [1977, 800],
    [1977, 640],
    [1969, 621],
    [1893, 621],
    [1893, 612],
    [1662, 612],
  ]);
  const housing = drum
    .subtract(slots(1600, 1893))
    .subtract(socket(JOINTS.directHousing, along(1795), along(1915)));
  const stop = union(
    turned([[1664, 660], [1686, 650], [1716, 650], [1716, 724], [1702, 724], [1664, 682]]),
    tongued({ ...DRUM_TONGUES, body: 76.6 }, along(1690), along(1716), 0.2)
      .subtract(cylinderX(radiusAt(660), -500, 500)),
  );
  return union(housing, stop, snapRing(1680, 1689), springSeat(1692, 1701, [1692, 1729]));
}

export function directPiston(): Solid {
  const face = pointAt(pistonFace(packs.direct, 0));
  return turned([
    [1966, 630],
    [1901, 630],
    [1901, 640],
    [face, 640],
    [face, 704],
    [1901, 704],
    [1901, 718],
    [1936, 718],
    [1936, 772],
    [1829, 772],
    [1829, 938],
    [1850, 938],
    [1850, 796],
    [1966, 796],
  ]);
}

const WIRE = 1.8;

/** From x = 0, where the housing holds it, to its piston. */
export function forwardSpring(): Solid {
  return coilX({ radius: 5.4, wire: WIRE, height: springs.forward.length, away: springs.forward.radius });
}

export function directSpring(): Solid {
  return coilX({ radius: 5.4, wire: WIRE, height: springs.direct.length, away: springs.direct.radius });
}

export function intermediateSpring(): Solid {
  return coilX({
    radius: 4.6,
    wire: WIRE - 0.4,
    height: springs.intermediate.length,
    away: springs.intermediate.radius,
  });
}
