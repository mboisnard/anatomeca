import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderZ, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { wheels } from '../layout.ts';
import { CONE } from './free-wheels.ts';
import { along, hubs } from './section.ts';
import { HUB_SPLINES } from './shafts.ts';
import { dogs, DOGS } from './teeth.ts';

/** Three keys around each hub push the rings. */
const KEY_ANGLES = [0, 120, 240] as const;
const HALF_HUB = 9.4;
/** What a sleeve leaves free around the teeth it slides over. */
const PLAY = 0.15;
const PITCH = (2 * Math.PI * DOGS.foot) / facts.dogTeeth.value;

/** The sleeve seen from its own middle. The groove holds the fork. */
export const SLEEVE = {
  half: 13.9,
  body: 36.2,
  flange: 41.3,
  groove: [-9.9, -2.6],
  fifthGroove: [-0.5, 6.8],
} as const;

/** Splined on its shaft, it carries the sleeve. */
function hub(bore: Solid): Solid {
  const web = 3.4;
  const hollow = [-1, 1].map((side) => turnedX([
    [19.5, side * web],
    [23.4, side * web],
    [24, side * (HALF_HUB + 1)],
    [19, side * (HALF_HUB + 1)],
  ]));
  const slots = KEY_ANGLES.map((angle) => boxBetween([-20, 22.2, -5.3], [20, 40, 5.3]).rotate([angle, 0, 0]));
  return union(
    cylinderX(DOGS.foot, -HALF_HUB, HALF_HUB),
    dogs({ count: facts.dogTeeth.value, inner: 30, outer: DOGS.top, width: DOGS.width }, [-HALF_HUB, HALF_HUB], {}),
  ).subtract(union(bore, ...hollow, ...slots));
}

/** Both hubs of the secondary shaft are the same. */
export function secondaryHub(): Solid {
  const { count, foot, top, width } = HUB_SPLINES;
  return hub(splines({ count, foot: foot + 0.05, top: top + 0.1, width: width + 0.1 }, -20, 20));
}

/** The cup on its outer side stops the keys, since there is no second wheel there. */
export function fifthHub(): Solid {
  const cup = turnedX([
    [22.4, -HALF_HUB + 0.5],
    [22.4, -14],
    [34, -14],
    [34, -15.6],
    [20.6, -15.6],
    [20.6, -HALF_HUB + 0.5],
  ]);
  // The nut goes in there
  const recess = cylinderX(20.6, -20, -2.4);
  const primary = splines({ count: 24, foot: 9.3, top: 10.3, width: 1.5 }, -20, 20);
  return union(hub(primary).subtract(recess), cup);
}

/** Its inner teeth slide over those of the hub, then over those of the ring and of the wheel. */
function sleeve(outside: Solid): Solid {
  const inner = DOGS.top + PLAY;
  const teeth = dogs({
    count: facts.dogTeeth.value,
    inner: DOGS.foot + PLAY + 0.3,
    outer: inner + 1,
    width: PITCH - DOGS.width - 2 * PLAY,
  }, [-SLEEVE.half, SLEEVE.half], { from: true, to: true }).rotate([180 / facts.dogTeeth.value, 0, 0]);
  const notch = turnedX([[30, -3.4], [32.4, -1.4], [32.4, 1.4], [30, 3.4]]);
  return union(outside.subtract(cylinderX(inner, -20, 20)), teeth.subtract(notch));
}

function grooved([from, to]: readonly [number, number]): Solid {
  return turnedX([
    [30, -SLEEVE.half],
    [SLEEVE.flange - 1, -SLEEVE.half],
    [SLEEVE.flange, -SLEEVE.half + 1],
    [SLEEVE.flange, Math.max(from, -SLEEVE.half + 1.5)],
    [SLEEVE.body, Math.max(from, -SLEEVE.half + 1.5)],
    [SLEEVE.body, to],
    [SLEEVE.flange, to],
    [SLEEVE.flange, SLEEVE.half - 1],
    [SLEEVE.flange - 1, SLEEVE.half],
    [30, SLEEVE.half],
  ]);
}

export function firstSecondSleeve(): Solid {
  return sleeve(grooved(SLEEVE.groove));
}

/** The teeth of the reverse gear are cut around it. */
export function thirdFourthSleeve(): Solid {
  const teeth = toothedWheel(wheels.reverseSecondary, [0.4, 13.1]);
  return sleeve(union(grooved(SLEEVE.groove).trimByPlane([-1, 0, 0], 0), teeth, cylinderX(34, 0, SLEEVE.half)));
}

export function fifthSleeve(): Solid {
  const [from, to] = SLEEVE.fifthGroove;
  const outside = turnedX([
    [30, along(81) - hubs.fifth],
    [36.4, along(81) - hubs.fifth],
    [SLEEVE.flange, from - 3.4],
    [SLEEVE.flange, from],
    [SLEEVE.body, from],
    [SLEEVE.body, to],
    [SLEEVE.flange, to],
    [SLEEVE.flange, to + 3],
    [38, to + 3.4],
    [37, SLEEVE.half],
    [30, SLEEVE.half],
  ]);
  return sleeve(outside).trimByPlane([1, 0, 0], along(81) - hubs.fifth);
}

/** Bronze, seen from the middle of the hub, on the side of the clutch. Its notches hold the keys with some play. */
export function synchroRing(): Solid {
  const gap = 0.2 + facts.ringTravel.value * ((CONE.end - CONE.start) / (CONE.to - CONE.from));
  const [near, far] = [CONE.from - 0.1, CONE.to - 0.8];
  const slope = (CONE.end - CONE.start) / (CONE.to - CONE.from);
  function inner(away: number): number {
    return CONE.start + gap + (away - CONE.from) * slope;
  }
  const collar = 13.9;
  const body = turnedX([
    [inner(near), near],
    [30.5, near],
    [30.5, collar],
    [DOGS.foot, collar],
    [DOGS.foot, far],
    [inner(far), far],
  ]);
  const grooves = [11.4, 12.9, 14.4].map((away) => turnedX([
    [inner(away) - 1, away - 0.25],
    [inner(away) + 0.35, away - 0.15],
    [inner(away) + 0.35, away + 0.15],
    [inner(away) - 1, away + 0.25],
  ]));
  const notches = KEY_ANGLES.map((angle) => boxBetween([0, 20, -6.8], [12.8, 40, 6.8]).rotate([angle, 0, 0]));
  const teeth = dogs(
    { count: facts.dogTeeth.value, inner: 29.6, outer: DOGS.top, width: DOGS.width },
    [collar + 0.1, far],
    { from: true },
  );
  return union(body, teeth).subtract(union(...grooves, ...notches));
}

/** A roller in its cage, on a flat spring that pushes it into the notch of the sleeve. */
export function key(): Solid {
  const cage = union(
    boxBetween([-12.4, 28.9, -4.9], [12.4, 30.3, 4.9]),
    boxBetween([-7, 24.4, -4.9], [7, 30.3, 4.9]),
  ).subtract(cylinderZ(4.15, -6, 6, { y: 27.5 }));
  const spring = finish('polished-steel', boxBetween([-8, 23, -4], [8, 23.6, 4]));
  return union(cage, spring, finish('polished-steel', cylinderZ(4.05, -4.8, 4.8, { y: 27.5 })));
}
