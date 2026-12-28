import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderY,
  drilled,
  hull,
  turnedY,
  union,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { oilFilter } from '../layout.ts';
import { bracketInlet, bracketOutlet, FILTER_PAD } from '../oil-ways.ts';

const RADIUS = facts.oilFilterDiameter.value / 2;
const WALL = 1.5;
/** The pleated paper that the oil goes through, from the outside to the middle. */
const ELEMENT = { inside: 13, outside: 26, from: -6, to: 82, pleats: 16 };

/** The sealed can, screwed under a cast bracket that also carries the oil pressure switch. */
export function oilFilterOnBracket(): Solid {
  const [x, , z] = oilFilter;
  const shape = union(
    cylinderY(RADIUS - 1, 86, 96, { x, z }),
    hull(cylinderY(RADIUS - 6, 95, 102, { x, z }), boxBetween([x - 14, 96, FILTER_PAD], [x + 24, 140, 134])),
    cylinderY(11, 96, 152, { x: x - 14, z: 148 }),
  );
  const ways = union(...[bracketInlet, bracketOutlet].map(({ through, radius }) => drilled(through, radius)));
  const pressureSwitch = union(hexNut(9), cylinderY(6, 5, 20)).translate([x - 14, 152, 148]);
  const screws = [[-12, 134], [18, 134], [18, 112]].map(([dx = 0, y = 0]) => (
    hexNut(6).rotate([90, 0, 0]).translate([x + dx, y, 134 + (140 - y) * 0.55])));
  return union(
    can().translate([x, 0, z]).subtract(ways),
    finish('gasket', element().translate([x, 0, z])),
    finish('aluminium', shape.subtract(ways)),
    finish('steel', pressureSwitch),
    ...screws,
  );
}

function can(): Solid {
  return turnedY([
    [0, -17],
    [RADIUS - 9, -17],
    [RADIUS - 3, -14],
    [RADIUS, -8],
    [RADIUS, 80],
    [RADIUS - 2, 86],
    [0, 86],
    [0, ELEMENT.to],
    [RADIUS - WALL - 2, ELEMENT.to],
    [RADIUS - WALL, 79],
    [RADIUS - WALL, -7],
    [RADIUS - WALL - 3, -12],
    [RADIUS - 10, -15],
    [0, -15],
  ]);
}

function element(): Solid {
  const { inside, outside, from, to, pleats } = ELEMENT;
  const cap = cylinderY(outside, from - 2, from);
  return union(cap, ...Array.from({ length: pleats }, (_, i) => (
    boxBetween([inside, from - 0.5, -0.5], [outside, to, 0.5]).rotate([0, (i * 360) / pleats, 0]))));
}
