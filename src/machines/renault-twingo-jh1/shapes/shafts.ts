import { hexagonX } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { cylinderX, cylinderY, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { wheels } from '../layout.ts';
import { along, planes } from './section.ts';

/** Where a wheel is cut into its shaft, the seam is under its teeth: they are drawn apart to show which one works. */
const SEATS = { first: 10.4, second: 12, third: 12, fourth: 12, reverse: 8.4 } as const;
/** Of the holes that take the oil through the shafts. */
const OIL = { primary: 5.3, secondary: 3.9 };
const PRIMARY_SPLINES = { count: 24, foot: 9.2, top: 10.2, width: 1.4 };
const CLUTCH_SPLINES = { count: 26, foot: 9.9, top: 11.3, width: 1.4 };
export const HUB_SPLINES = { count: 30, foot: 13.8, top: 15, width: 1.6 } as const;
export const FIFTH_SPLINES = { count: 24, foot: 10, top: 11, width: 1.5 } as const;
/** The foot of the pinions with few teeth would be cut away without it. */
export const SMALL_PINION_SHIFT = 0.5;

export const OUTPUT_SHIFT = 0.35;
/** A wheel goes on its seat without touching it everywhere. */
const FIT = 0.05;

export function primaryShaft(): Solid {
  const body = turnedX([
    [0, along(77)],
    [8.4, along(77)],
    [9, along(79)],
    [9, along(94)],
    [9.2, along(94)],
    [9.2, along(117)],
    [16.4, along(117.5)],
    [16.4, along(163)],
    [12.5, along(163)],
    [12.5, along(213)],
    [SEATS.fourth, along(215)],
    [SEATS.fourth, along(254)],
    [SEATS.reverse, along(256)],
    [SEATS.reverse, along(318)],
    [SEATS.third, along(320)],
    [SEATS.second, along(403)],
    [15.5, along(403)],
    [15.5, along(429)],
    [12.6, along(441)],
    [12.6, along(481)],
    [SEATS.first, along(481)],
    [SEATS.first, along(518)],
    [12.5, along(518)],
    [12.5, along(587)],
    [11.3, along(590)],
    [11.3, along(692)],
    [CLUTCH_SPLINES.foot, along(695)],
    [CLUTCH_SPLINES.foot, along(766)],
    [8.6, along(770)],
    [0, along(770)],
  ]);
  const seats = finish('polished-steel', union(
    cylinderX(16.5, along(118.5), along(162)),
    cylinderX(12.5, along(522), along(586)),
  ));
  return union(
    body,
    seats,
    splines(PRIMARY_SPLINES, along(94), along(117)),
    splines(CLUTCH_SPLINES, along(693), along(766)),
  ).subtract(cylinderX(OIL.primary, along(70), along(147)));
}

/** The first gear and the reverse gear are cut into the shaft, the others are fitted on it. */
export function firstPrimary(): Solid {
  return toothedWheel(wheels.firstPrimary, [along(481), along(518)], { shift: SMALL_PINION_SHIFT, plane: planes.first })
    .subtract(cylinderX(SEATS.first + FIT, along(480), along(519)));
}

export function secondPrimary(): Solid {
  return union(
    toothedWheel(wheels.secondPrimary, [along(368), along(401)]),
    cylinderX(18.5, along(366), along(370)),
    cylinderX(19, along(400), along(403)),
  ).subtract(cylinderX(SEATS.second + FIT, along(360), along(410)));
}

export function thirdPrimary(): Solid {
  return toothedWheel(wheels.thirdPrimary, [along(338), along(365)])
    .subtract(cylinderX(SEATS.third + FIT, along(330), along(370)));
}

export function fourthPrimary(): Solid {
  const recess = turnedX([[17, along(212)], [27, along(212)], [26, along(219)], [18, along(219)]]);
  return toothedWheel(wheels.fourthPrimary, [along(216), along(243)], { plane: planes.fourth })
    .subtract(cylinderX(SEATS.fourth + FIT, along(210), along(250)))
    .subtract(recess);
}

export function reversePrimary(): Solid {
  return toothedWheel(wheels.reversePrimary, [along(256), along(318)], { shift: SMALL_PINION_SHIFT })
    .subtract(cylinderX(SEATS.reverse + FIT, along(250), along(325)));
}

export function secondaryShaft(): Solid {
  const body = turnedX([
    [0, along(149)],
    [10, along(149)],
    [10, along(175)],
    [12.5, along(177)],
    [12.5, along(213)],
    [HUB_SPLINES.foot, along(216)],
    [HUB_SPLINES.foot, along(220)],
    [15, along(221)],
    [15, along(270)],
    [HUB_SPLINES.foot, along(271)],
    [HUB_SPLINES.foot, along(309)],
    [15, along(310)],
    [15, along(423)],
    [HUB_SPLINES.foot, along(424)],
    [HUB_SPLINES.foot, along(465)],
    [15, along(466)],
    [15, along(517)],
    [19, along(517)],
    [19, along(568)],
    [17, along(570)],
    [17, along(606)],
    [15.5, along(608)],
    [0, along(608)],
  ]);
  const oilHoles = [241, 332, 393, 487].map((point) => cylinderY(2, 0, 20, { x: along(point) }));
  return union(
    body,
    splines(FIFTH_SPLINES, along(149), along(175)),
    splines(HUB_SPLINES, along(271), along(309)),
    splines(HUB_SPLINES, along(424), along(465)),
    toothedWheel(wheels.outputPinion, [along(517), along(567)], { shift: OUTPUT_SHIFT, plane: planes.output }),
    finish('polished-steel', cylinderX(17, along(571), along(605))),
  ).subtract(union(
    cylinderX(OIL.secondary, along(232), along(612)),
    cylinderX(4.6, along(140), along(206)),
    ...oilHoles,
  ));
}

/** Screwed on the end of the primary shaft, it holds the hub of the fifth gear. */
export function primaryNut(): Solid {
  return union(hexagonX(24, along(79), along(91)), cylinderX(13.6, along(90), along(92.4)))
    .subtract(cylinderX(9.05, along(70), along(100)));
}

/** It pulls the fixed wheel of the fifth gear against the bearing. */
export function secondaryScrew(): Solid {
  return union(
    hexagonX(16, along(115), along(129)),
    cylinderX(13, along(129), along(134)),
    cylinderX(15.5, along(134), along(147.5)),
    cylinderX(4.5, along(146), along(203)),
  );
}

export function thrustWashers(): Solid {
  return cylinderX(21, along(361.6), along(371.4)).subtract(cylinderX(15.1, along(350), along(380)));
}
