import type { Vector } from '../../../core/vector.ts';
import { finish } from '../../../modelling/finish.ts';
import { cylinderX, hull, plateX, turnedX, union, type SidePoint, type Solid } from '../../../modelling/solid.ts';
import { toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { axes, wheels } from '../layout.ts';
import { along, hubs } from './section.ts';
import { SMALL_PINION_SHIFT } from './shafts.ts';
import { SLEEVE } from './synchronisers.ts';

/**
 * The three rods stand side by side under the secondary shaft. The manual only shows them in perspective, p. 21-10 and
 * 21-30: their places are ours, between what they have to go around.
 */
export const RODS = {
  firstSecond: { y: -79, z: 2.5 },
  thirdFourth: { y: -96.5, z: 23 },
  fifth: { y: -97, z: 0 },
} as const;
const ROD = 6;
const FORK_CLEARANCE = 0.4;

interface Fork {
  rod: { y: number; z: number };
  shaft: Vector;
  /** Between the two walls of the groove. */
  groove: readonly [number, number];
  /** How far each arm goes around, in radians. */
  arms?: readonly [number, number];
}

/** Two arms around the sleeve, with a pad at each end, on a boss that a pin holds to the rod. */
function fork({ rod, shaft: [, shaftY, shaftZ], groove, arms: [back, front] = [1.45, 1.45] }: Fork): Solid {
  const [from, to] = [groove[0] + FORK_CLEARANCE, groove[1] - FORK_CLEARANCE];
  const [inner, outer] = [SLEEVE.body + FORK_CLEARANCE, 49];
  const towards = Math.atan2(rod.z - shaftZ, rod.y - shaftY);
  function arc(radius: number, [before, after]: readonly [number, number]): SidePoint[] {
    return Array.from({ length: 25 }, (_, i) => {
      const angle = towards - before + (i / 24) * (before + after);
      return [shaftZ + radius * Math.sin(angle), shaftY + radius * Math.cos(angle)];
    });
  }
  const middle = (from + to) / 2;
  const arms = plateX(
    [...arc(outer, [back, front]), ...arc(SLEEVE.flange + 0.8, [back, front]).toReversed()],
    middle - 4.6,
    middle + 4.6,
  );
  const pads = plateX([...arc(SLEEVE.flange + 2, [back, front]), ...arc(inner, [back, front]).toReversed()], from, to);
  const root = hull(
    plateX([...arc(outer, [0.62, 0.62]), ...arc(outer - 5, [0.62, 0.62]).toReversed()], middle - 4.4, middle + 4.4),
    cylinderX(9.5, middle - 4.4, middle + 4.4, rod),
  ).subtract(cylinderX(SLEEVE.flange + 0.8, middle - 6, middle + 6, { y: shaftY, z: shaftZ }));
  const boss = cylinderX(10.5, middle - 11, middle + 11, rod);
  const pin = finish('polished-steel', turnedX([[0, -11.2], [2.4, -11.2], [2.4, 11.2], [0, 11.2]])
    .rotate([0, 0, 90]).translate([middle + 7.5, rod.y, rod.z]));
  return union(arms, pads, root, boss, pin);
}

/** The notches at the end hold a ball that a spring pushes: the rod stays in gear. */
function rod(at: { y: number; z: number }, [from, to]: readonly [number, number]): Solid {
  const bar = turnedX([
    [0, from],
    [ROD - 1, from],
    [ROD, from + 1],
    [ROD, to - 1],
    [ROD - 1, to],
    [0, to],
  ]);
  const notches = [0, 7.5, 15].map((step) => {
    const middle = along(203) + step;
    return turnedX([
      [ROD - 1.3, middle - 0.4],
      [ROD + 1, middle - 2.6],
      [ROD + 1, middle + 2.6],
      [ROD - 1.3, middle + 0.4],
    ]);
  });
  return finish('polished-steel', bar.subtract(union(...notches))).translate([0, at.y, at.z]);
}

function inGroove(hub: number, [from, to]: readonly [number, number]): readonly [number, number] {
  return [hub + from, hub + to];
}

export function firstSecondFork(): Solid {
  const place = RODS.firstSecond;
  return union(
    fork({ rod: place, shaft: axes.secondary, groove: inGroove(hubs.firstSecond, SLEEVE.groove) }),
    rod(place, [along(196), along(566)]),
  );
}

export function thirdFourthFork(): Solid {
  const place = RODS.thirdFourth;
  return union(
    fork({ rod: place, shaft: axes.secondary, groove: inGroove(hubs.thirdFourth, SLEEVE.groove), arms: [1.45, 0.75] }),
    rod(place, [along(196), along(566)]),
  );
}

export function fifthFork(): Solid {
  const place = RODS.fifth;
  return union(
    fork({ rod: place, shaft: axes.primary, groove: inGroove(hubs.fifth, SLEEVE.fifthGroove) }),
    rod(place, [along(86), along(566)]),
  );
}

export const IDLER_BORE = 8;

/** Seen from its own axis, parked beside the teeth of the sleeve. */
export function idler(): Solid {
  const [from, to] = [along(243.5), along(268)];
  const collar = turnedX([
    [IDLER_BORE, to - 1],
    [18, to - 1],
    [18, to + 2],
    [15, to + 2],
    [15, to + 8],
    [18, to + 8],
    [18, to + 10.5],
    [IDLER_BORE, to + 10.5],
  ]);
  return union(toothedWheel(wheels.idler, [from, to], { shift: -SMALL_PINION_SHIFT }), collar)
    .subtract(cylinderX(IDLER_BORE + 0.1, along(200), along(330)));
}

export function idlerShaft(): Solid {
  return cylinderX(IDLER_BORE, along(196), along(566), { y: axes.idler[1], z: axes.idler[2] });
}
