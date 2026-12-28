import type { ToothedWheel } from '../../../core/mechanisms/gear-pair.ts';
import { finish } from '../../../modelling/finish.ts';
import { cylinderX, turnedX, union, type ProfilePoint, type Solid } from '../../../modelling/solid.ts';
import { splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { wheels } from '../layout.ts';
import { along, hubs } from './section.ts';
import { FIFTH_SPLINES, SMALL_PINION_SHIFT } from './shafts.ts';
import { dogs, DOGS, turnedBeside } from './teeth.ts';

/** Leaves room for the oil between a free wheel and its shaft. */
const BORE = 15.15;
const FIFTH_BORE = 16.65;

/** The polished cone that the ring rubs on, from the hub to the teeth. The ring has the same slope. */
export const CONE = { from: 9.9, to: 16.6, start: 27.4, end: 28.3 } as const;
/** Where the teeth that a sleeve grips are, from the middle of the hub. */
const GRIP = { from: 17, to: 20.6 } as const;

interface FreeWheel {
  wheel: ToothedWheel;
  hub: number;
  /** On which side of the hub the wheel is: 1 towards the clutch. */
  side: 1 | -1;
  bore: number;
  /** Of the teeth, from the middle of the hub. */
  teeth: readonly [number, number];
  /** Where the body ends, from the middle of the hub. */
  end: number;
  shift?: number;
  /** The hollow that saves weight. */
  hollow: readonly ProfilePoint[];
}

function freeWheel({ wheel, hub, side, bore, teeth: [near, far], end, shift = 0, hollow }: FreeWheel): Solid {
  const cone = finish('polished-steel', turnedBeside(hub, side, [
    [bore, CONE.from],
    [CONE.start, CONE.from],
    [CONE.end, CONE.to],
    [bore, CONE.to],
  ]));
  const [from, to] = side === 1 ? [hub + near, hub + far] : [hub - far, hub - near];
  const grip = side === 1 ? [hub + GRIP.from, hub + GRIP.to] as const : [hub - GRIP.to, hub - GRIP.from] as const;
  return union(
    cone,
    turnedBeside(hub, side, [[bore - 1, CONE.to], [30, CONE.to], [30, near + 0.5], [bore - 1, near + 0.5]]),
    turnedBeside(hub, side, [[bore - 1, near], [22, near], [22, end], [bore - 1, end]]),
    dogs(
      { count: facts.dogTeeth.value, inner: 29, outer: DOGS.top, width: DOGS.width },
      grip,
      side === 1 ? { from: true } : { to: true },
    ),
    turnedBeside(hub, side, [
      [29, GRIP.from + 1.2],
      [DOGS.foot, GRIP.from + 1.2],
      [DOGS.foot, near + 0.5],
      [29, near + 0.5],
    ]),
    toothedWheel(wheel, [from, to], { shift }),
  )
    .subtract(cylinderX(bore, hub - 60, hub + 60))
    .subtract(turnedBeside(hub, side, hollow))
    .subtract(turnedBeside(hub, side, [[0, end], [22.05, end], [22.05, far + 1], [0, far + 1]]));
}

/** A hollow in the face away from the hub, between two radii. */
function hollow([inner, outer]: readonly [number, number], depth: number, end: number): readonly ProfilePoint[] {
  return [
    [inner, end + 5],
    [outer + 1, end + 5],
    [outer - 0.5, depth + 2],
    [outer - 2.5, depth],
    [inner + 2, depth],
    [inner, depth + 2],
  ];
}

export function firstSecondary(): Solid {
  return freeWheel({
    wheel: wheels.firstSecondary,
    hub: hubs.firstSecond,
    side: 1,
    bore: BORE,
    teeth: [22, 37.8],
    end: 36.4,
    shift: -SMALL_PINION_SHIFT,
    hollow: hollow([22, 42.5], 30, 37.8),
  });
}

export function secondSecondary(): Solid {
  return freeWheel({
    wheel: wheels.secondSecondary,
    hub: hubs.firstSecond,
    side: -1,
    bore: BORE,
    teeth: [23.4, 41],
    end: 39,
    hollow: hollow([22, 35], 32.6, 41),
  });
}

export function thirdSecondary(): Solid {
  return freeWheel({
    wheel: wheels.thirdSecondary,
    hub: hubs.thirdFourth,
    side: 1,
    bore: BORE,
    teeth: [24.4, 40],
    end: 37,
    hollow: hollow([22, 30], 32.5, 40),
  });
}

export function fourthSecondary(): Solid {
  return freeWheel({
    wheel: wheels.fourthSecondary,
    hub: hubs.thirdFourth,
    side: -1,
    bore: BORE,
    teeth: [23.6, 38.8],
    end: 38.4,
    hollow: hollow([22, 27.5], 36, 38.8),
  });
}

/** The one free wheel of the primary shaft. */
export function fifthPrimary(): Solid {
  return freeWheel({
    wheel: wheels.fifthPrimary,
    hub: hubs.fifth,
    side: 1,
    bore: FIFTH_BORE,
    teeth: [23.5, 39.3],
    end: 34,
    hollow: hollow([21.9, 30], 33, 39.3),
  });
}

/** The other wheels of the secondary shaft are free, this one always turns with it. */
export function fifthSecondary(): Solid {
  const { count, foot, top, width } = FIFTH_SPLINES;
  return union(
    toothedWheel(wheels.fifthSecondary, [hubs.fifth + 23.5, hubs.fifth + 39.3]),
    turnedX([[9, along(148)], [18, along(148)], [18, along(176)], [9, along(176)]]),
  ).subtract(splines({ count, foot: foot + 0.05, top: top + 0.1, width: width + 0.1 }, along(140), along(180)))
    .subtract(cylinderX(16.5, along(140), along(148)));
}
