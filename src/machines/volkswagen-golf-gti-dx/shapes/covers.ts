import { hexNut } from '../../../modelling/fasteners.ts';
import { boxBetween, cylinderX, cylinderY, hull, pressed, union, type Point, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { camshaftHeight, deckHeight } from '../layout.ts';

/** The thin covers that close the engine. Their outlines are read on the photos of the FIA form. */
const SHEET = 2;
const BLOCK_BOTTOM = deckHeight - facts.blockHeight.value;

function corners(x: number, y: number, z: number): Point[] {
  return [-1, 1].flatMap((dx) => [-1, 1].map((dz): Point => [dx * x, y, dz * z]));
}

function edge(x: number, y: number, z: number): Point[] {
  return [[-x, y, z], [x, y, z]];
}

/** A flat plate with round corners, standing on `from`. */
function plate([x, z]: readonly [number, number], radius: number, from: number, to: number): Solid {
  return hull(...corners(x, 0, z).map((corner) => cylinderY(radius, from, to, { x: corner[0], z: corner[2] })));
}

/** A tray, deeper in the middle. At the back its bottom rises on both sides of the drain plug. */
export function oilSump(): Solid {
  function tray(inset: number): Solid {
    const opening = plate([170, 78], 16 - inset, BLOCK_BOTTOM - 4, BLOCK_BOTTOM + 1);
    const bottom = [...edge(122, -122, 48), ...edge(30, -134, 42), ...edge(112, -70, -46), ...edge(22, -100, -42)];
    return hull(opening, pressed(bottom, 32 - inset));
  }
  const flange = plate([176, 94], 10, BLOCK_BOTTOM - 3, BLOCK_BOTTOM - 0.2);
  const screws = [-165, -110, -55, 0, 55, 110, 165].flatMap((x) => [-99, 99].map((z) => (
    hexNut(5).rotate([180, 0, 0]).translate([x, BLOCK_BOTTOM - 3, z]))));
  const drainPlug = hexNut(12).rotate([-115, 0, 0]).translate([0, -113.5, -71]);
  return union(tray(0), flange)
    .subtract(tray(SHEET))
    .subtract(boxBetween([-300, BLOCK_BOTTOM - 0.2, -200], [300, 50, 200]))
    .add(union(...screws, drainPlug));
}

/** The cover above the camshaft, with its oil filler cap on the side of the belt. */
export function camshaftCover(): Solid {
  const seat = camshaftHeight + 0.3;
  const top = camshaftHeight + 42;
  function shell(inset: number): Solid {
    return hull(
      plate([172, 40], 9 - inset, seat - 1, seat + 2),
      pressed(corners(170, top - 10, 33), 10 - inset),
    );
  }
  const flange = plate([176, 46], 8, seat, seat + 3);
  const ridge = hull(...corners(118, 0, 9).map(([x, , z]) => cylinderY(6, top - 4, top + 3, { x: x + 34, z })));
  const nuts = [-170, -57, 57, 170].flatMap((x) => [-49, 49].map((z) => hexNut(6.5).translate([x, seat + 3, z])));
  const cap = union(
    cylinderY(22, top - 4, top + 5, { x: FILLER }),
    cylinderY(25, top + 5, top + 13, { x: FILLER }),
    boxBetween([FILLER - 22, top + 12, -4], [FILLER + 22, top + 19, 4]),
  );
  return union(shell(0), flange, ridge)
    .subtract(shell(SHEET))
    .add(union(cap, ...nuts))
    .subtract(boxBetween([-300, 0, -200], [300, seat, 200]))
    .subtract(cylinderX(15, -300, -160, { y: camshaftHeight }));
}

const FILLER = -134;
