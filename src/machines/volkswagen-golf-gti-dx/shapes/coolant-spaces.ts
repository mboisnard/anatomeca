import { socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, boxSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  coneZ,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  union,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import {
  backRisers,
  blockInlet,
  frontRisers,
  headChannel,
  headOutlet,
  HOSE,
  INLET,
  JACKET,
  onPump,
  OUTLET,
  PUMP_PIPES,
  SLOTS,
} from '../coolant-ways.ts';
import { cylinderPosition, CYLINDERS, deckHeight, headFace } from '../layout.ts';
import { drill } from './oil-drillings.ts';

/** The pipes that the hose is slipped over. */
export const PIPE = 11;
/** Photo D: about 30 mm from one side of the hose to the other. */
const HOSE_SIZE = 15;

/** What the cores leave for the coolant in the castings, and the parts that carry it outside. */
export function coolantSlots(from: number, to: number): Solid[] {
  return SLOTS.map(({ cylinder, side, depth }) => {
    const x = cylinderPosition(cylinder);
    // Each slot follows the bore: it is further from the middle where it is nearer to the axis of the cylinder
    return hull(...[[14, 48.5], [28, 42.5]].map(([across = 0, z = 0]) => (
      cylinderY(2.8, from, to, { x: x + side * across, z: depth * z }))));
  });
}

function aroundCylinders(radius: number, from: number, to: number): Solid {
  return union(...CYLINDERS.map((cylinder) => cylinderY(radius, from, to, { x: cylinderPosition(cylinder) })));
}

export function blockCoolantSpaces(): Solid[] {
  const { inside, outside, end, back, front, top } = JACKET;
  const jacket = aroundCylinders(outside, back, top)
    .intersect(boxBetween([-end, back, -outside], [end, top, outside]))
    .subtract(aroundCylinders(inside, back - 1, top + 1))
    .subtract(boxBetween([-end - 1, back - 1, 0], [end + 1, front, outside + 1]));
  return [jacket, ...coolantSlots(top - 1, deckHeight + 5), drill(blockInlet)];
}

/** @param face the flat side of the block that the pump is bolted to */
export function blockCoolantBosses(face: number): Skin[] {
  return [
    ...CYLINDERS.map((cylinder) => (
      barSkin([cylinderPosition(cylinder), 95, 0], [cylinderPosition(cylinder), 190, 0], JACKET.outside + 6))),
    boxSkin([INLET.x, INLET.y, face - 24], [17, 17, 28], 5),
  ];
}

export function headCoolantSpaces(): Solid[] {
  return [
    ...coolantSlots(headFace - 1, headFace + 14),
    ...[headChannel, headOutlet, ...frontRisers, ...backRisers].map(drill),
  ];
}

export function headOutletBoss(): Skin {
  return boxSkin([OUTLET.x - 9, OUTLET.y, OUTLET.face - 14], [29, 32, 18], 4);
}

/** Photo D: a screw above on the left, another one below. The foot goes from one to the other, around the barrel. */
const OUTLET_SCREWS = [{ x: OUTLET.x - 22, y: OUTLET.y + 20 }, { x: OUTLET.x - 5, y: OUTLET.y - 25 }];
const BARREL = 16;

/** The outline of the foot of the flange, which is also that of the face milled for it. */
export function outletFoot(from: number, to: number, margin = 0): Solid {
  return hull(
    cylinderZ(BARREL + 5 + margin, from, to, OUTLET),
    ...OUTLET_SCREWS.map((at) => cylinderZ(7.5 + margin, from, to, at)),
  );
}

/**
 * The flange on the head: a hose goes back to the pump, another one, not drawn, to the radiator.
 * Its two openings are read on photo D, its foot and its depth are estimated.
 */
export function coolantOutlet(): Solid {
  const { x, y, face, middle, end } = OUTLET;
  const foot = face + 7;
  const outside = union(
    outletFoot(face, foot),
    // The barrel melts into its foot
    ...[[4.5, 2, 0], [2, 0.6, 1.5], [0.6, 0, 3.2]].map(([from = 0, to = 0, up = 0]) => (
      coneZ([BARREL + from, BARREL + to], foot + up - 0.1, foot + up + 1.8).translate([x, y, 0]))),
    cylinderZ(BARREL, foot, end, { x, y }),
    cylinderX(PIPE, x - 38, x, { y, z: middle }),
  );
  return outside.subtract(union(
    cylinderZ(9, face - 1, end + 1, { x, y }),
    cylinderZ(13, face + 6, end + 1, { x, y }),
    cylinderX(PIPE - 2, x - 39, x, { y, z: middle }),
  )).add(union(...OUTLET_SCREWS.map((at) => socketScrew(6).rotate([90, 0, 0]).translate([at.x, at.y, foot]))));
}

/** The short hose of a cold engine, and its two clamps. */
export function bypassHose(): Solid {
  const [size, bore] = [{ steps: 32, sides: 14 }, PIPE + 0.4];
  const { bypass } = PUMP_PIPES;
  const ends = [[OUTLET.x - 34, OUTLET.y, OUTLET.middle], onPump([bypass.end - 7, bypass.y, bypass.z])];
  const clamps = ends.map(([x = 0, y = 0, z = 0]) => (
    cylinderX(HOSE_SIZE + 1.2, x - 4, x + 4, { y, z })
      .subtract(cylinderX(HOSE_SIZE - 0.5, x - 5, x + 5, { y, z }))));
  const hose = tube(HOSE, { ...size, radius: HOSE_SIZE }).subtract(tube(HOSE, { ...size, radius: bore }));
  return union(hose, finish('steel', union(...clamps)));
}
