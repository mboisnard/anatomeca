import { bevelGear } from '../../../modelling/bevel-gear.ts';
import { around } from '../../../modelling/round.ts';
import { boxBetween, cylinderX, cylinderY, plateX, sphere, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { splines } from '../../../modelling/toothed-wheel.ts';
import { facts } from '../facts.ts';
import { along } from '../section.ts';
import { RING } from './gears.ts';

const CENTRE = along.crossPin;
/** From the point where the axes of the small gears meet. */
const [CONE, FACE] = [36, 12];
/** Of the round room in the case, and of the backs of the planets that turn against it. */
const ROOM = 40;
/** The room is flat at both ends, where the side gears lean on the case. */
const THRUST = 30.5;
const PIN = 8;
/** Of the hollow ends of the side gears, which turn in the case. */
const HUB = 17;

/** It carries the ring gear and the pin of the planets. Two windows let the small gears in, and the oil. */
export function differentialCase(): Solid {
  const [near, far] = [along.axleBearing, along.farAxleBearing];
  const seat = facts.axleBearingBore.value / 2;
  const { bore, rim, web, bolts } = RING;
  const [, flange] = along.secondPair;
  const outside = turnedX([
    [0, near[0]],
    [seat - 1, near[0]],
    [seat, near[0] + 1],
    [seat, near[1]],
    [25, near[1]],
    [27, near[1] + 2],
    [46, CENTRE - 22],
    [46, web[0] - 6],
    [bore - 0.05, web[0] - 3],
    [bore - 0.05, web[1]],
    [rim - 0.1, web[1]],
    [rim - 0.1, flange],
    [57, flange],
    [30, far[0] - 6],
    [25, far[0]],
    [seat, far[0]],
    [seat, far[1] - 1],
    [seat - 1, far[1]],
    [0, far[1]],
  ]);
  const rib = plateX([[-2.5, 24], [2.5, 24], [2.5, 60], [-2.5, 60]], flange - 1, far[0] - 8)
    .intersect(turnedX([[0, flange - 1], [60, flange - 1], [60, flange + 2], [31, far[0] - 8], [0, far[0] - 8]]));
  const room = union(
    sphere(ROOM).intersect(cylinderX(ROOM, -THRUST, THRUST)).translate([CENTRE, 0, 0]),
    cylinderX(HUB + 0.1, near[0] - 1, far[1] + 1),
    cylinderY(PIN, -60, 60, { x: CENTRE }),
    boxBetween([CENTRE - 19, -21, -60], [CENTRE + 21, 21, 60]),
  );
  return union(outside, around(8, rib, 22.5))
    .subtract(union(room, around(bolts.count, cylinderX(bolts.radius, web[1] - 1, flange + 1, { y: bolts.away }), 11)));
}

export function crossPin(): Solid {
  return cylinderY(PIN - 0.05, -45.5, 45.5, { x: CENTRE });
}

/** Free on the pin, its round back against the case. Seen from the point where the axes meet. */
export function planet(): Solid {
  return bevelGear({
    teeth: facts.planetTeeth.value,
    mate: facts.sideGearTeeth.value,
    cone: CONE,
    face: FACE,
    back: ROOM + 1,
  }).subtract(cylinderX(PIN + 0.05, 0, 60)).intersect(sphere(ROOM - 0.1));
}

/** Splined inside for the shaft of a wheel of the car. Drawn for the side of the reducer cover. */
function sideGear(): Solid {
  const teeth = bevelGear({
    teeth: facts.sideGearTeeth.value,
    mate: facts.planetTeeth.value,
    cone: CONE,
    face: FACE,
    back: 23,
    // A gap at the top, where the planet has a tooth
  }).rotate([180 / facts.sideGearTeeth.value, 0, 0]).intersect(sphere(ROOM - 0.1));
  const bore = union(cylinderX(11.8, 0, 80), splines({ count: 26, foot: 11.7, top: 13, width: 1.6 }, 0, 80));
  const back = cylinderX(25, 20, THRUST - 0.05).intersect(sphere(ROOM - 0.05));
  return union(teeth, back, cylinderX(HUB, 20, 48)).subtract(bore);
}

export function leftSideGear(): Solid {
  return sideGear().translate([CENTRE, 0, 0]);
}

export function rightSideGear(): Solid {
  return sideGear().rotate([0, 180, 0]).translate([CENTRE, 0, 0]);
}
