import { bevelGear } from '../../../modelling/bevel-gear.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderY, cylinderZ, sphere, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { splines, toothedWheel } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { wheels } from '../layout.ts';
import { along, planes } from './section.ts';
import { OUTPUT_SHIFT } from './shafts.ts';

/** The cross pin, where the axes of the four small gears meet. */
const CENTRE = facts.crossPin.value;
const CONE = 38;
const FACE = 12;
const PIN = 8;
const RING_BORE = 70;

export function ring(): Solid {
  return toothedWheel(wheels.differentialRing, [along(523), along(571)], { shift: -OUTPUT_SHIFT, plane: planes.output })
    .subtract(cylinderX(RING_BORE, along(500), along(600)));
}

/** It turns with the ring and carries the cross pin. Two windows let the small gears in, and the oil. */
export function differentialCase(): Solid {
  const outside = turnedX([
    [38.6, along(525)],
    [RING_BORE - 0.05, along(525)],
    [RING_BORE - 0.05, along(573)],
    [54, along(574)],
    [54, along(576.5)],
    [facts.largeBearingBore.value / 2, along(576.5)],
    [facts.largeBearingBore.value / 2, along(607)],
    [46.6, along(627)],
    [46.6, along(735)],
    [44, along(742)],
    [43, along(770)],
    [29, along(783)],
    [25.5, along(785)],
    [25.5, along(803)],
    [23, along(804)],
    [23, along(847)],
    [facts.smallBearingBore.value / 2, along(847)],
    [facts.smallBearingBore.value / 2, along(889)],
    [14.2, along(889)],
    [14.2, along(768)],
    [38.6, along(767)],
  ]);
  const windows = boxBetween([along(655), -19, -60], [along(750), 19, 60]);
  return union(outside.subtract(windows)).subtract(cylinderY(PIN, -60, 60, { x: CENTRE }));
}

export function crossPin(): Solid {
  return cylinderY(PIN - 0.05, -46, 46).translate([CENTRE, 0, 0])
    .subtract(cylinderX(2.4, along(690), along(740)));
}

/** Free on the cross pin, its round back against the case. Seen from the point where the axes meet. */
export function planet(): Solid {
  return bevelGear({
    teeth: facts.planetTeeth.value,
    mate: facts.sideGearTeeth.value,
    cone: CONE,
    face: FACE,
    back: 36.5,
  }).subtract(cylinderX(PIN + 0.1, 0, 60)).intersect(sphere(38.3));
}

function sideGear(): Solid {
  // A gap at the top, where a planet has a tooth
  return bevelGear({
    teeth: facts.sideGearTeeth.value,
    mate: facts.planetTeeth.value,
    cone: CONE,
    face: FACE,
    back: 27.6,
  }).rotate([180 / facts.sideGearTeeth.value, 0, 0]);
}

/** The left drive shaft ends in a tripod: its three rollers slide in the three grooves of this bowl. */
export function leftSideGear(): Solid {
  const bowl = cylinderX(38.2, along(549), along(660)).subtract(cylinderX(21.5, along(540), along(668)));
  const groove = cylinderX(13.5, along(540), along(655), { y: 21 });
  const grooves = [0, 120, 240].map((angle) => groove.rotate([angle, 0, 0]));
  const gear = sideGear().rotate([0, 180, 0]).translate([CENTRE, 0, 0]);
  const neck = turnedX([[12, along(662)], [31, along(662)], [38.2, along(655)], [38.2, along(648)], [12, along(648)]]);
  return union(bowl, neck, gear)
    .subtract(union(...grooves))
    .subtract(cylinderX(13, along(630), along(700)));
}

/** The right one is pushed on these splines. */
export function rightSideGear(): Solid {
  const stub = turnedX([
    [0, along(745)],
    [13.9, along(745)],
    [13.9, along(912)],
    [12, along(914)],
    [12, along(978)],
    [8, along(990)],
    [0, along(990)],
  ]);
  const cut = splines({ count: 21, foot: 11.8, top: 13.2, width: 2 }, along(918), along(980));
  return union(sideGear().translate([CENTRE, 0, 0]), stub, cut, finish('polished-steel', cylinderX(13.95, along(890), along(910))))
    .subtract(cylinderZ(2.6, -20, 20, { x: along(958) }))
    .subtract(cylinderX(9, along(700), along(750)));
}
