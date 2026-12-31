import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  hull,
  pressed,
  turnedX,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { COVER_FACE, HEAD_FACE } from '../layout.ts';
import { CHAIN_END, FLYWHEEL_END, HEAD_END, ROCKER_STANDS, STAND_FOOT, SUMP_SCREWS, SUMP_WALL } from '../stations.ts';
import { END_CAP, SEAL } from './crank-gear.ts';
import { RIM } from './head.ts';
import { insideTheSump } from './outline.ts';
import { STAND_BOLT } from './valve-gear.ts';

/** The pressed steel covers, painted black. Their outlines are read on the photos of the FIA form. */
const SHEET = 1.5;

/** The cork under the rocker cover, and under the sump. */
const CORK = 3;

/** Held by two nuts, on the long studs of the first and of the last stand of the rockers. */
export function rockerCover(): Solid {
  const [seat, top] = [COVER_FACE + CORK, COVER_FACE + 74];
  function rim(from: number, to: number, margin: number): Solid {
    return hull(...[-1, 1].flatMap((side) => [RIM.from + 15, RIM.to - 15].map((z) => (
      cylinderY(14 + margin, from, to, { x: side * (HEAD_END - 16), z })))));
  }
  function shell(inset: number): Solid {
    const upper: Point[] = [-1, 1].flatMap((side) => [-24, 30].map((z): Point => [side * 160, top - 20, z]));
    return hull(rim(seat - 1, seat + 3, -2 - inset), pressed(upper, 20 - inset));
  }
  const nuts = [ROCKER_STANDS[0], ROCKER_STANDS.at(-1)].map((x = 0) => union(
    hexNut(8).translate([x, top - 0.5, STAND_BOLT]),
    finish('steel', cylinderY(3.4, HEAD_FACE + STAND_FOOT + 58, top + 2, { x, z: STAND_BOLT })),
  ));
  const cap = union(
    cylinderY(20, top - 3, top + 3, { x: FILLER.x, z: FILLER.z }),
    finish('black-plastic', union(
      cylinderY(23, top + 3, top + 11, FILLER),
      boxBetween([FILLER.x - 20, top + 10, FILLER.z - 4], [FILLER.x + 20, top + 17, FILLER.z + 4]),
    )),
  );
  const cork = finish('gasket', rim(COVER_FACE, seat, 0).subtract(rim(0, 500, -3)));
  const cover = union(shell(0), rim(seat, seat + SHEET, 0), cap)
    .subtract(union(shell(SHEET), rim(0, seat, 2)));
  return union(cover, cork, ...nuts);
}

/** Read on a photo of the engine on its stand: the cap where the oil is poured in. */
const FILLER = { x: 66, z: 0 };

/** The edge of the sump, from screw to screw. */
function edge(from: number, to: number, radius: number): Solid {
  return union(...SUMP_SCREWS.map(([x, z], i) => {
    const [nextX, nextZ] = SUMP_SCREWS[(i + 1) % SUMP_SCREWS.length] ?? [x, z];
    const here = cylinderY(radius, from, to, { x, z });
    return x === nextX ? here : hull(here, cylinderY(radius, from, to, { x: nextX, z: nextZ }));
  }));
}

/** The two ends go round the last bearings, with a rubber seal in between, clear of the bolts of the caps. */
const ENDS = [[CHAIN_END, CHAIN_END + END_CAP.depth], [SEAL.from, FLYWHEEL_END]] as const;
const [FIRST, LAST] = [CHAIN_END, FLYWHEEL_END - 1];
/** How deep it is: photos C and D show it deep from the chain to the middle, then rising towards the flywheel. */
const DEPTH = { ends: 68, middle: 122 };
/** The round corner at the bottom of the walls: how far in, then how high. */
const CORNER = [[0, 16], [3, 7], [8, 2], [15, 0]] as const;

/** The walls, straight down from the edge, and what closes them. */
function well(inset: number, top: number): Solid {
  const [low, high] = [-DEPTH.middle + inset, -DEPTH.ends + inset];
  const [first, last] = [FIRST + inset, LAST - inset];
  const profile = union(
    hull(
      boxBetween([first, high, -200], [LAST - 45, 1, 200]),
      boxBetween([-150, low, -200], [58, low + 1, 200]),
    ),
    boxBetween([first, high, -200], [last, 1, 200]),
  );
  const corners = SUMP_WALL.map(([x, z]) => hull(...CORNER.map(([inwards, up]) => (
    cylinderY(0.5, low + up, low + up + 1, {
      x: x - Math.sign(x) * (inwards + 0.5),
      z: z - Math.sign(z) * (inwards + inset + 0.5),
    })))));
  const middle = cylinderY(1, low, low + 17, { z: 10 });
  const bottom = corners.map((corner, i) => hull(corner, corners[(i + 1) % corners.length] ?? corner, middle));
  const walls = insideTheSump(low + 16, top, inset);
  return union(walls, ...bottom).intersect(profile);
}

export function oilSump(): Solid {
  const under = -CORK;
  const inside = well(SHEET, 1);
  const cork = finish('gasket', edge(under, 0, 11).subtract(inside));
  const screws = SUMP_SCREWS.map(([x, z]) => hexNut(5.5).rotate([180, 0, 0]).translate([x, under - SHEET, z]));
  const drain = hexNut(10).rotate([180, 0, 0]).translate([10, -DEPTH.middle, 0]);
  const round = END_CAP.radius + 5;
  const seals = ENDS.map(([from, to]) => finish('rubber', turnedX([
    [END_CAP.radius + 0.5, from + 1],
    [round, from + 1],
    [round, to - 2.5],
    [END_CAP.radius + 0.5, to - 2.5],
  ]).intersect(boxBetween([from, -100, -100], [to, 0, 100]))));
  const shell = union(well(0, under), edge(under - SHEET, under, 11))
    .subtract(inside)
    .subtract(cylinderX(round - 0.1, -300, 300));
  return union(shell, cork, ...screws, drain, ...seals);
}
