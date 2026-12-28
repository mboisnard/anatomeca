import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { boxBetween, cylinderX, hull, union, type Solid } from '../../../modelling/solid.ts';
import { blockBottom, intermediateShaft } from '../layout.ts';
import { SEAL_RADIUS } from './bottom-end.ts';
import { BLOCK_END } from './ends.ts';
import { SHAFT_JOURNAL, SHAFT_NOSE } from './timing.ts';

/**
 * The three flanges that close the ends of the block around its shafts, each with its seal. "Section": the drawings of
 * the related 1.5 litre diesel engine, p. 185 and 186 of the report by Volkswagen. The parts catalogue gives the front
 * one for this engine. Their outlines are estimated between the points measured on the section.
 */
const [, SHAFT_Y, SHAFT_Z] = intermediateShaft;
/** The lip rubs on its shaft: enough room for two round shapes made of flat faces. */
const LIP = 0.1;
/** Section: the screws, seen from the end of the engine. */
const SCREWS = [[-64, 2.6], [64, 2.6], [-64, -43], [64, -43]] as const;
/**
 * How far each flange stands out of the block: estimated, since the sprocket of the belt is
 * close to the front one, and the flywheel to the rear one. The sump is screwed under their feet.
 */
export const FLANGE_DEPTH = { front: 12, rear: 13 };
const FOOT = { half: 92, height: 8 };

interface Seal {
  shaft: number;
  outside: number;
  from: number;
  to: number;
}

function seal({ shaft, outside, from, to }: Seal, at = {}): Solid {
  return finish('rubber', cylinderX(outside, from, to, at).subtract(cylinderX(shaft + LIP, from - 1, to + 1, at)));
}

/** A plate against the block, a ring around the seal, and a foot as wide as the sump. Drawn away from x = 0. */
function crankshaftFlange(ring: number, plate: number, depth: number, housing: number): Solid {
  const foot = boxBetween([0, blockBottom, -FOOT.half], [plate, blockBottom + FOOT.height, FOOT.half]);
  return union(
    hull(cylinderX(ring, 0, plate), foot, ...SCREWS.map(([z, y]) => cylinderX(8, 0, plate, { y, z }))),
    cylinderX(ring, 0, housing),
    boxBetween([0, blockBottom, -FOOT.half], [depth, blockBottom + FOOT.height, FOOT.half]),
  );
}

export function frontSealFlange(): Solid {
  const [ring, plate] = [30, 6];
  const outside = -BLOCK_END - FLANGE_DEPTH.front;
  const housing = crankshaftFlange(ring, plate, FLANGE_DEPTH.front, 10).mirror([1, 0, 0]).translate([-BLOCK_END, 0, 0]);
  const screws = SCREWS.map(([z, y]) => hexNut(6).rotate([0, 0, 90]).translate([-BLOCK_END - plate, y, z]));
  return union(
    housing.subtract(cylinderX(23, outside - 1, -BLOCK_END + 1)),
    seal({ shaft: SEAL_RADIUS.front, outside: 23.2, from: -BLOCK_END - 9.5, to: -BLOCK_END - 1 }),
    ...screws,
  );
}

/** What the front flange takes of the room of the belt cover. */
export function flangeFoot(): Solid {
  return crankshaftFlange(30, 6, FLANGE_DEPTH.front, 6).mirror([1, 0, 0]).translate([-BLOCK_END, 0, 0]);
}

export function rearSealFlange(): Solid {
  const [ring, plate] = [55, 6];
  const outside = BLOCK_END + FLANGE_DEPTH.rear;
  const housing = crankshaftFlange(ring, plate, FLANGE_DEPTH.rear, FLANGE_DEPTH.rear).translate([BLOCK_END, 0, 0]);
  const screws = SCREWS.map(([z, y]) => hexNut(5.5).rotate([0, 0, -90]).translate([BLOCK_END + plate, y, z]));
  return union(
    housing.subtract(cylinderX(51.8, BLOCK_END - 1, outside + 1)),
    seal({ shaft: SEAL_RADIUS.rear, outside: 52, from: BLOCK_END + 3, to: outside - 0.5 }),
    ...screws,
  );
}

/** It goes a little into the bore of the shaft, and keeps it in the block. */
export function intermediateShaftFlange(): Solid {
  const at = { y: SHAFT_Y, z: SHAFT_Z };
  const [outside, into] = [-BLOCK_END - 10, -BLOCK_END + 8];
  const screws = [-35, 35].map((up) => ({ y: SHAFT_Y + up, z: SHAFT_Z }));
  const plate = hull(
    cylinderX(28, outside, -BLOCK_END, at),
    ...screws.map((screw) => cylinderX(8.5, outside, -BLOCK_END, screw)),
  );
  return union(
    union(plate, cylinderX(SHAFT_JOURNAL + 0.3, -BLOCK_END - 1, into, at))
      .subtract(cylinderX(SHAFT_NOSE + 1.5, outside - 1, into + 1, at))
      .subtract(cylinderX(22.8, outside - 1, -BLOCK_END - 1, at)),
    seal({ shaft: SHAFT_NOSE, outside: 23, from: outside + 0.5, to: -BLOCK_END - 1 }, at),
    ...screws.map(({ y, z }) => hexNut(6).rotate([0, 0, 90]).translate([outside, y, z])),
  );
}
