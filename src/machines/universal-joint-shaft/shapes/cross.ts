import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { STRAP_BOLT } from './forks.ts';

/** The cross and what it carries: the joint at the origin, a pin along y. Read on the photos of the maker. */
const HALF_PIN = facts.crossSpan.value / 2;
const PIN = facts.pinDiameter.value / 2;
const NEEDLE = facts.needleDiameter.value / 2;
const CUP = facts.cupDiameter.value / 2;
/** From the centre: the face of the forged block, the end of a pin, and the bottom of a cup. */
const [BLOCK, PIN_END, CUP_BOTTOM] = [19.3, 37.6, 37.8];
const SHOULDER = { radius: 9.6, end: 22.4 };
const NEEDLES = 29;

/** An octagon, thicker in its middle, with rounded edges. */
function block(x: number, y: number, z: number): number {
  const [b, c, edge] = [Math.abs(y), Math.abs(z), 2.5];
  const thick = Math.abs(x) - 11 + 0.08 * Math.max(b, c);
  const wide = Math.max(b - BLOCK, c - BLOCK, (b + c - 29) / Math.SQRT2);
  return Math.sqrt(Math.max(thick + edge, 0) ** 2 + Math.max(wide + edge, 0) ** 2) - edge;
}

/** The two pins, along y and z, in one forging. Grease reaches the four bearings through the holes in the pins. */
export function cross(): Solid {
  const forged = casting(block, [[-12, -21, -21], [12, 21, 21]], 1.1);
  const pin = turnedY([
    [0, 0],
    [SHOULDER.radius, 0],
    [SHOULDER.radius, SHOULDER.end - 0.4],
    [SHOULDER.radius - 0.4, SHOULDER.end],
    [PIN, SHOULDER.end + 0.6],
    [PIN, PIN_END - 1],
    [PIN - 1, PIN_END],
    [0, PIN_END],
  ]);
  const arms = [0, 90, 180, 270].map((turn) => pin.rotate([turn, 0, 0]));
  const holes = union(cylinderY(3.2, -PIN_END - 1, PIN_END + 1), cylinderZ(3.2, -PIN_END - 1, PIN_END + 1));
  const seat = cylinderY(4.6, 18.6, 26).rotate([45, 0, 0]);
  const fitting = finish('polished-steel', greaseFitting()).translate([0, 18.4, 0]).rotate([45, 0, 0]);
  return union(forged, finish('polished-steel', union(...arms))).subtract(union(holes, seat)).add(fitting);
}

/** Where the grease gun clips on, upright on y = 0. */
export function greaseFitting(): Solid {
  const hexagon = hull(...Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * 2 * Math.PI;
    return cylinderY(0.4, 0, 3.4, { x: 3.4 * Math.cos(angle), z: 3.4 * Math.sin(angle) });
  }));
  const nipple = turnedY([
    [0, 0],
    [2.6, 0],
    [2.6, 4.6],
    [1.9, 5.4],
    [1.9, 6.4],
    [3.1, 7.6],
    [3.1, 8.4],
    [1.7, 10],
    [0.6, 10],
    [0, 9.5],
  ]);
  return union(hexagon, nipple);
}

/** A cup with its race inside, and the seal that keeps the grease in. */
export function bearingCup(): Solid {
  const race = PIN + 2 * NEEDLE + 0.03;
  const cup = turnedY([
    [race, 21.8],
    [12, 21.8],
    [12, 25],
    [CUP, 25],
    [CUP, HALF_PIN - 0.8],
    [CUP - 0.8, HALF_PIN],
    [0, HALF_PIN],
    [0, CUP_BOTTOM],
    [race, CUP_BOTTOM],
  ]);
  const inner = SHOULDER.radius + 0.1;
  const seal = finish('blue-plastic', turnedY([
    [inner, BLOCK + 0.5],
    [11.4, BLOCK + 0.5],
    [12.6, 21],
    [13.1, 22.6],
    [13.1, 24.9],
    [11.9, 24.9],
    [11.9, 21.7],
    [inner, 21.7],
  ]));
  return union(cup, seal);
}

export function needles(): Solid {
  const middle = PIN + NEEDLE;
  return union(...Array.from({ length: NEEDLES }, (_, i) => {
    const angle = (i / NEEDLES) * 2 * Math.PI;
    const at = { x: middle * Math.cos(angle), z: middle * Math.sin(angle) };
    return cylinderY(NEEDLE - 0.02, SHOULDER.end + 0.8, PIN_END - 0.2, at);
  }));
}

/** Springs into the groove of an ear, over the bottom of the cup. Its ends are bent inwards for the pliers. */
export function snapRing(): Solid {
  const [from, to] = [HALF_PIN + 0.05, HALF_PIN + 1.45];
  const ring = turnedY([[12.1, from], [CUP + 1, from], [CUP + 1, to], [12.1, to]]);
  const gap = boxBetween([0, from - 1, -5.5], [20, to + 1, 5.5]);
  const ends = [1, -1].map((side) => hull(
    cylinderY(1.1, from, to, { x: 11.7, z: side * 6.4 }),
    cylinderY(1.3, from, to, { x: 6.8, z: side * 4.6 }),
  ));
  return union(ring.subtract(gap), ...ends);
}

/** Bent over the cup, with its two bolts screwed into the end yoke. The yoke is towards +x. */
export function strap(): Solid {
  const [inside, outside, width] = [CUP + 0.05, CUP + 1.65, 5.4];
  const band = cylinderY(outside, STRAP_BOLT - width, STRAP_BOLT + width);
  const lugs = boxBetween([-1.6, STRAP_BOLT - width, -26], [0, STRAP_BOLT + width, 26]);
  const beyond = boxBetween([-0.05, 0, -40], [40, 60, 40]);
  const bolts = [1, -1].map((side) => bolt().translate([0, STRAP_BOLT, (side * facts.strapBoltSpacing.value) / 2]));
  return union(
    union(band, lugs).subtract(union(cylinderY(inside, 0, 60), beyond)),
    ...bolts,
  );
}

function bolt(): Solid {
  const head = hull(...Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * 2 * Math.PI;
    return cylinderX(0.5, -5.8, -1.6, { y: 5.9 * Math.cos(angle), z: 5.9 * Math.sin(angle) });
  }));
  return finish('painted-steel', union(head, cylinderX(3.1, -2, 14)));
}
