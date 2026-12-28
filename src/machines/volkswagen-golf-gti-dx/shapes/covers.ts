import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, cylinderY, hull, pressed, union, type Point, type Solid } from '../../../modelling/solid.ts';
import { blockBottom, camshaftHeight } from '../layout.ts';
import { BLOCK_END, CAM_SEAL_RING } from './ends.ts';
import { FLANGE_DEPTH } from './sealing-flanges.ts';

/** The thin covers that close the engine. Their outlines are read on the photos of the FIA form. */
const SHEET = 2;
/** Estimated: the parts catalogue shows the gasket of the sump, not its thickness. */
const GASKET = 1.5;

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
    const opening = plate([170, 78], 16 - inset, blockBottom - 4, blockBottom + 1);
    const bottom = [...edge(122, -122, 48), ...edge(30, -134, 42), ...edge(112, -70, -46), ...edge(22, -100, -42)];
    return hull(opening, pressed(bottom, 32 - inset));
  }
  // The rim goes past the block, under the flanges of the crankshaft: its last screws hold there
  const [beltEnd, flywheelEnd] = [-BLOCK_END - FLANGE_DEPTH.front, BLOCK_END + FLANGE_DEPTH.rear];
  function rim(from: number, to: number): Solid {
    return hull(...[beltEnd + 10, flywheelEnd - 10].flatMap((x) => (
      [-93, 93].map((z) => cylinderY(10, from, to, { x, z })))));
  }
  const gasket = finish('gasket', rim(blockBottom - GASKET, blockBottom).subtract(tray(SHEET)));
  const flange = rim(blockBottom - GASKET - SHEET, blockBottom - GASKET);
  const screws = [
    ...[-165, -110, -55, 0, 55, 110, 165].flatMap((x) => [-99, 99].map((z) => [x, z] as const)),
    ...[beltEnd + 5.5, flywheelEnd - 5.5].flatMap((x) => [-55, 0, 55].map((z) => [x, z] as const)),
  ].map(([x, z]) => hexNut(5).rotate([180, 0, 0]).translate([x, blockBottom - GASKET - SHEET, z]));
  const drainPlug = hexNut(12).rotate([-115, 0, 0]).translate([0, -113.5, -71]);
  return union(tray(0), flange)
    .subtract(tray(SHEET))
    .subtract(boxBetween([-300, blockBottom - GASKET, -200], [300, 50, 200]))
    .add(union(gasket, ...screws, drainPlug));
}

/** The cover above the camshaft, with its oil filler cap on the side of the belt. */
export function camshaftCover(): Solid {
  const seat = camshaftHeight;
  const top = camshaftHeight + 42;
  function shell(inset: number): Solid {
    return hull(
      plate([172, 40], 9 - inset, seat - 1, seat + 2),
      pressed(corners(170, top - 10, 33), 10 - inset),
    );
  }
  const flange = plate([BLOCK_END - 9, 46], 8, seat, seat + 3);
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
    .subtract(cylinderX(CAM_SEAL_RING.radius + 0.1, -300, -160, { y: camshaftHeight }));
}

const FILLER = -134;
