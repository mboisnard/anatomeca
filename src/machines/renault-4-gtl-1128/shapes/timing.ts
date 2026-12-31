import { chainLink, chainSprocket } from '../../../modelling/chain.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderZ,
  hull,
  plateX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { CAMSHAFT } from '../layout.ts';
import { CHAIN_END, CHAIN_PLANE, COVER_INSIDE, COVER_SCREWS, TENSIONER } from '../stations.ts';
import { gapAt, sprocketRadius, timingChain } from '../timing-drive.ts';
import { around, NOSE } from './crank-gear.ts';
import { CAM_CORE } from './valve-gear.ts';

/** Of a single row of rollers. No document found gives more than its number of links. */
const ROLLER = 2.4;
const PLATE = { height: 3.6, inside: 2.7, outside: 3.6 };
/** Half of a sprocket: cut from a steel plate, it goes between the plates of the chain. */
const HALF_TOOTH = 2.3;

export function timingChainLink(): Solid {
  return chainLink({ pitch: facts.chainPitch.value, ...PLATE, pin: 2 });
}

/** Pressed on the nose of the crankshaft, around its own axis. */
export function crankshaftSprocket(): Solid {
  const wheel = chainSprocket({
    teeth: facts.crankshaftSprocketTeeth.value,
    radius: sprocketRadius.crankshaft,
    roller: ROLLER,
    gapAt: gapAt.crankshaft,
  }, CHAIN_PLANE - HALF_TOOTH, CHAIN_PLANE + HALF_TOOTH);
  return union(wheel, cylinderX(20, CHAIN_PLANE - 10, CHAIN_PLANE + 3.9))
    .subtract(cylinderX(NOSE.radius, -300, 0));
}

/** Around the axis of the camshaft, with six round holes and the bolt that holds it. */
export function camshaftSprocket(): Solid {
  const [from, to] = [CHAIN_PLANE - HALF_TOOTH, CHAIN_PLANE + HALF_TOOTH];
  const wheel = chainSprocket({
    teeth: facts.camshaftSprocketTeeth.value,
    radius: sprocketRadius.camshaft,
    roller: ROLLER,
    gapAt: gapAt.camshaft,
  }, from, to);
  const holes = around(6, 27).map(([y, z]) => cylinderX(7.4, from - 1, to + 1, { y, z }));
  const hub = cylinderX(17, to - 1, CHAIN_END + 0.9).subtract(cylinderX(CAM_CORE, -300, 0));
  const bolt = union(
    cylinderX(17, from - 3, from),
    hexNut(9).rotate([0, 0, 90]).translate([from - 3, 0, 0]),
  );
  return union(wheel.subtract(union(...holes, cylinderX(CAM_CORE, -300, 0))), hub, finish('steel', bolt));
}

/** Two screws hold it on the block, and keep the camshaft from sliding out. */
export function camshaftPlate(): Solid {
  const [z, y] = CAMSHAFT;
  const [from, to] = [CHAIN_END + 1, CHAIN_END + 4];
  const ears = [-1, 1].map((side) => ({ y: y + side * 8, z: z + side * 29 }));
  const screws = ears.map((at) => union(
    hexNut(5).rotate([0, 0, 90]).translate([from, at.y, at.z]),
    cylinderX(2.9, from - 1, to + 11, at),
  ));
  return union(
    hull(cylinderX(22, from, to, { y, z }), ...ears.map((at) => cylinderX(9, from, to, at)))
      .subtract(cylinderX(CAM_CORE + 0.2, -300, 0, { y, z })),
    ...screws,
  );
}

/** Where the ears of that plate are, for the block that they are screwed to. */
export const PLATE_EARS = [-1, 1].map((side) => ({ y: CAMSHAFT[1] + side * 8, z: CAMSHAFT[0] + side * 29 }));

/** Oil under pressure pushes its plunger, which presses a rubber shoe on the loose side of the chain. */
export function chainTensioner(): Solid {
  const { z: [left, right], y: [bottom, top], plunger, screws } = TENSIONER;
  const [from, to] = [CHAIN_END - 17, CHAIN_END];
  const body = union(
    boxBetween([to - 2.5, bottom - 3, left], [to, top + 3, right + 4]),
    boxBetween([from, plunger - 10, left], [to - 2, plunger + 10, right]),
    ...screws.map(([z, y]) => cylinderX(8, from + 3, to - 2, { y, z })),
  );
  const { center: [middleZ, middleY], radius, towards } = timingChain.tensioner;
  const face = radius - PLATE.height;
  function arc(inner: number, outer: number, half: number, width: number): Solid {
    const angles = Array.from({ length: 9 }, (_, i) => towards - half + (i / 8) * 2 * half);
    function edge(distance: number, turns: readonly number[]): SidePoint[] {
      return turns.map((turn) => [middleZ + distance * Math.sin(turn), middleY + distance * Math.cos(turn)]);
    }
    const outline = [...edge(outer, angles), ...edge(inner, angles.toReversed())];
    return plateX(outline, CHAIN_PLANE - width, CHAIN_PLANE + width);
  }
  const shoe = arc(face - 4.5, face, 0.2, 6);
  const backing = arc(face - 6.5, face - 4.5, 0.19, 6.5);
  const pushed = middleZ + Math.sqrt((face - 5) ** 2 - (plunger - middleY) ** 2);
  const rod = cylinderZ(5, right - 6, pushed, { x: CHAIN_PLANE, y: plunger });
  const bolts = screws.map(([z, y]) => hexNut(6.5).rotate([0, 0, 90]).translate([from + 3, y, z]));
  return union(
    body,
    finish('polished-steel', rod),
    finish('steel', backing),
    finish('rubber', shoe),
    ...bolts,
  );
}

/** Radius of the pressed dome around each shaft: wide enough for the chain, and short of the screws. */
const DOME = { camshaft: 61, crankshaft: 46, corner: 9 };
const SHEET = 1.5;

/** The dome, as its inside or its outside. */
function dome(margin: number, depth: number): Solid {
  const [z, y] = CAMSHAFT;
  const corners = [[-58, 14], [-52, 62]] as const;
  function outline(shrunk: number, from: number, to: number): Solid {
    const by = margin - shrunk;
    return hull(
      cylinderX(DOME.camshaft + by, from, to, { y, z }),
      cylinderX(DOME.crankshaft + by, from, to),
      ...corners.map(([aside, up]) => cylinderX(DOME.corner + by, from, to, { y: up, z: aside })),
    );
  }
  return hull(outline(0, depth + 5, CHAIN_END + 1), outline(4, depth, depth + 1));
}

/** The rim follows the screws, then goes round the last bearing cap. */
function rim(from: number, to: number): Solid {
  return hull(
    cylinderX(52, from, to),
    ...COVER_SCREWS.map(([z, y]) => cylinderX(9, from, to, { y, z })),
  );
}

/** Pressed steel. The crankshaft ends inside it: nothing comes out at this end of the engine. */
export function timingCover(): Solid {
  const out = COVER_INSIDE - SHEET;
  function bulge(margin: number, end: number): Solid {
    return hull(cylinderX(22 + margin, end, end + 1), cylinderX(28 + margin, COVER_INSIDE, COVER_INSIDE + 1));
  }
  const shell = union(dome(SHEET, out), bulge(SHEET, NOSE.end - 5 - SHEET), rim(CHAIN_END - SHEET, CHAIN_END))
    .subtract(union(dome(0, COVER_INSIDE), bulge(0, NOSE.end - 5)))
    .subtract(boxBetween([CHAIN_END, -300, -300], [0, 300, 300]));
  const screws = COVER_SCREWS.map(([z, y]) => hexNut(6).rotate([0, 0, 90]).translate([CHAIN_END - SHEET, y, z]));
  return union(shell, ...screws);
}
