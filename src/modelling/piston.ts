import { boxBetween, cylinderX, cylinderY, turnedY, union, type Solid } from './solid.ts';

/** Where a ring sits: the top of its groove above the pin, and the height of this groove. */
interface Ring {
  top: number;
  height: number;
}

/** In millimetres, from the axis of the pin. */
interface Piston {
  diameter: number;
  /** Up to the top. */
  crown: number;
  /** Down to the bottom. */
  skirt: number;
  pinDiameter: number;
  rings: readonly Ring[];
  /** What is taken out of the crown: a bowl, or room for the valves. A flat crown has none. */
  hollow?: Solid;
  /** Flat faces around it: fewer for a piston that is there in many copies. */
  sides?: number;
}

const GROOVE_DEPTH = 3.8;

/** The pin is at the origin, the crown at the top. */
export function ringedPiston({ diameter, crown, skirt, pinDiameter, rings, hollow, sides }: Piston): Solid {
  const radius = diameter / 2;
  const outside = turnedY([[0, -skirt], [radius, -skirt], [radius, crown - 1], [radius - 1, crown], [0, crown]], sides);
  const inside = turnedY([
    [0, -skirt - 1],
    [radius - 4.5, -skirt - 1],
    [radius - 7.5, 8],
    [radius - 13, crown - 14],
    [0, crown - 14],
  ], sides);
  const grooves = rings.map(({ top, height }) => ring([radius + 1, radius - GROOVE_DEPTH], [top - height, top], sides));
  const flats = [-1, 1].map((side) => boxBetween([side * 48 - 11, -skirt - 1, -24], [side * 48 + 11, 12, 24]));
  const bosses = pinBosses(crown).intersect(cylinderY(radius - 2, -skirt, crown - 2));

  return union(outside.subtract(inside), bosses)
    .subtract(union(cylinderX(pinDiameter / 2, -60, 60), ...hollow ? [hollow] : [], ...grooves, ...flats));
}

/** What holds the pin inside the piston. */
function pinBosses(crown: number): Solid {
  return union(...[-1, 1].flatMap((side) => [
    cylinderX(15, side * 25 - 11, side * 25 + 11),
    boxBetween([side * 24 - 8, 0, -15], [side * 24 + 8, crown - 10, 15]),
  ]));
}

type Pair = readonly [number, number];

function ring([outer, inner]: Pair, [from, to]: Pair, sides?: number): Solid {
  return turnedY([[inner, from], [outer, from], [outer, to], [inner, to]], sides);
}

/** The rings of one piston in its bore, their gaps 120° apart. */
export function ringSet(bore: number, rings: readonly Ring[], sides?: number): Solid {
  const radius = bore / 2 - 0.1;
  return union(...rings.map(({ top, height }, i) => (
    ring([radius, radius - 3.4], [top - height + 0.15, top - 0.15], sides)
      .subtract(boxBetween([radius - 6, top - 9, -0.5], [radius + 2, top + 2, 0.5]))
      .rotate([0, i * 120 + 40, 0]))));
}

/** Free to turn in the piston and in the rod. */
export function hollowPin(diameter: number, length: number): Solid {
  const [radius, half] = [diameter / 2, length / 2];
  return cylinderX(radius - 0.05, -half, half).subtract(cylinderX(radius - 3.5, -half - 1, half + 1));
}
