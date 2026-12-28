import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, hull, union, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import {
  beltPlane,
  blockBottom,
  camshaftHeight,
  coolantPump,
  intermediateShaft,
  sprocketRadius,
  tensioner,
} from '../layout.ts';
import { BLOCK_END, COVER_LUGS } from './ends.ts';
import { flangeFoot } from './sealing-flanges.ts';
import { COVER_NUT, STUD } from './timing.ts';

/**
 * The plastic cover of the timing belt, in two halves. Photos C and D of the FIA form: its edge comes against the
 * engine, a hump covers the nut of the tensioner, and two screws hold it at the back. "Section": the drawing of the
 * related 1.5 litre diesel engine, p. 186 of the report by Volkswagen.
 */
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;
const [OUTSIDE, INSIDE] = [beltPlane - 14.5, -BLOCK_END];
const WALL = 2;
/** Radius of its front edge, and height of the joint between its two halves, below the hump on photo C. */
const EDGE = 6;
const SEAM = 208;
/** The nose of the coolant pump passes in a hollow of the cover, between the belt and the pulley. */
const PUMP_NOSE = 16;
/** How far the head of a screw is from the block. */
const EAR = 9;

interface Lobe {
  radius: number;
  y: number;
  z: number;
}

const INTERMEDIATE: Lobe = { radius: sprocketRadius.intermediate, y: SHAFT_Y, z: SHAFT_Z };
const TENSIONER: Lobe = { radius: facts.tensionerRadius.value, y: tensioner[1], z: tensioner[2] - 8 };
const LOBES: readonly (readonly Lobe[])[] = [
  [{ radius: sprocketRadius.camshaft, y: camshaftHeight, z: 0 }, INTERMEDIATE, TENSIONER],
  [{ radius: sprocketRadius.crankshaft + 8, y: 0, z: 0 }, INTERMEDIATE, TENSIONER],
];

/** The two lobes that shelter the belt, with a round edge at the front. */
function around(margin: number, from: number, to: number, edge = EDGE): Solid {
  const round = [0, 0.13, 0.5, 1].map((part) => ({
    x: from + part * edge,
    inset: edge * (1 - Math.sqrt(part * (2 - part))),
  }));
  return union(...LOBES.map((lobes) => hull(...lobes.flatMap(({ radius, y, z }) => [
    ...round.map(({ x, inset }) => cylinderX(radius + margin - inset, x, x + 0.01, { y, z })),
    cylinderX(radius + margin, to - 0.01, to, { y, z }),
  ]))));
}

/**
 * Section: above the head, the cover goes back behind the sprocket and closes the way to the belt. Photo D: so it does
 * on both sides of the head, down to the joint of the two halves.
 */
function backWall(): Solid {
  // Only the edge rests on the engine
  return around(9, INSIDE - WALL - 0.5, INSIDE - 0.5, 0)
    .intersect(boxBetween([-300, SEAM, -200], [0, 600, 200]))
    .subtract(boxBetween([-300, 0, -60], [0, camshaftHeight, 50]))
    .subtract(cylinderX(24.5, -300, 0, { y: camshaftHeight }));
}

/** Around the nut of the tensioner. */
function hump(margin: number): Solid {
  const at = { y: tensioner[1], z: tensioner[2] };
  return hull(
    cylinderX(20 - margin, OUTSIDE, OUTSIDE + 3, at),
    cylinderX(14 - margin, COVER_NUT + margin, OUTSIDE, at),
  );
}

function ear({ y, z }: Omit<Lobe, 'radius'>): Solid {
  return hull(...[z, z + 14].map((depth) => cylinderX(9, INSIDE - EAR, INSIDE, { y, z: depth })));
}

export function beltCover(): Solid {
  const stud = cylinderX(STUD + 0.4, COVER_NUT - 20, OUTSIDE + 10, { y: tensioner[1], z: tensioner[2] });
  function hollow(clearance: number): Solid {
    return cylinderX(PUMP_NOSE + clearance, OUTSIDE - 1, INSIDE + 1, { y: coolantPump[1], z: coolantPump[2] });
  }
  // A rim makes its edge stiffer where it lies on the engine
  const shell = union(around(10, OUTSIDE, INSIDE), around(13, INSIDE - 3, INSIDE, 0), hump(0), ...COVER_LUGS.map(ear))
    .subtract(hollow(3))
    .subtract(union(around(8, OUTSIDE + WALL, INSIDE + 1, EDGE - 2).subtract(hollow(5)), hump(WALL)));
  const seam = boxBetween([-300, SEAM, -200], [0, SEAM + 1.4, 200])
    .subtract(around(8.8, OUTSIDE + 1.2, INSIDE + 1, EDGE - 1));
  const nut = hexNut(8).rotate([0, 0, 90]).translate([COVER_NUT, tensioner[1], tensioner[2]]);
  const screws = COVER_LUGS.map(({ y, z }) => hexNut(6).rotate([0, 0, 90]).translate([INSIDE - EAR, y, z]));

  return union(shell, backWall())
    .subtract(union(
      seam,
      cylinderX(24, OUTSIDE - 1, OUTSIDE + 10),
      stud,
      // At the bottom, its edge comes against the flange of the crankshaft
      flangeFoot(),
      boxBetween([-300, blockBottom - 100, -200], [0, blockBottom + 1, 200]),
    ))
    .add(finish('steel', union(nut.subtract(stud), ...screws)));
}
