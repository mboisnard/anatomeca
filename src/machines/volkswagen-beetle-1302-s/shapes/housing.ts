import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import {
  boxBetween,
  cylinderX,
  cylinderY,
  cylinderZ,
  drilled,
  hull,
  plateX,
  turnedX,
  union,
  type SidePoint,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine } from '../../../modelling/tube.ts';
import { fanAxis } from '../fan-drive.ts';
import { bankMiddle } from '../layout.ts';
import { COOLER, COOLER_BOX, FILLER, GENERATOR, HOUSING, JACKET, STAND } from '../stations.ts';

/** The black sheet that leads the air of the fan to the cylinders of both sides. */
const LEG = { inner: JACKET.inner, outer: 249, foot: 104 };
const HALF: readonly SidePoint[] = [[LEG.outer, LEG.foot], ...rounded([
  [254, 124],
  [266, 158],
  [274, 196],
  [272, 240],
  [259, 286],
  [236, 330],
  [204, 368],
  [164, 398],
  [116, 418],
  [60, 428],
  [0, 430],
])];

function rounded(corners: readonly SidePoint[]): SidePoint[] {
  return smoothLine(corners.map(([z, y]) => [0, y, z]), 30).map(([, y, z]) => [z, y]);
}

/** The outline moved inwards by the thickness of the sheet. */
function outline(inset: number): SidePoint[] {
  const right = HALF.map(([z, y]): SidePoint => {
    const [across, up] = [z, y - 250];
    const reach = Math.hypot(across, up);
    const scale = (reach - inset) / reach;
    return y === LEG.foot ? [z - inset, y + inset] : [across * scale, 250 + up * scale];
  });
  return [...right, ...right.slice(0, -1).toReversed().map(([z, y]): SidePoint => [-z, y])];
}

export function fanHousing(): Solid {
  const { half, wall } = HOUSING;
  const feet = [-1, 1].map((side) => {
    const [near, far] = [side * (LEG.inner + wall), side * (LEG.outer - wall)];
    const [left, right] = [Math.min(near, far), Math.max(near, far)];
    return boxBetween([-half + wall, LEG.foot - 1, left], [half - wall, LEG.foot + 4, right]);
  });
  const window = boxBetween(
    [half - 5, COOLER_BOX.foot + 14, COOLER_BOX.outer + 6],
    [half + 1, COOLER_BOX.top - 12, COOLER_BOX.inner - 6],
  );
  const shell = plateX(outline(0), -half, half).subtract(plateX(outline(wall), -half + wall, half - wall));
  return shell.subtract(union(
    ...feet,
    window,
    cylinderX(MOUTH, half - 5, half + 1, fanAxis),
    cylinderX(FAN_WAY, -half - 1, -half + 5, fanAxis),
  )).add(lip());
}

/** Where the air comes in, and the lid through which the fan is taken out, bolted to the generator. */
const [MOUTH, COVER, FAN_WAY] = [75, 122, 118];

function lip(): Solid {
  const { half } = HOUSING;
  return turnedX([[MOUTH, half - 1.6], [MOUTH + 1.6, half - 1.6], [MOUTH + 6, half + 5], [MOUTH + 4, half + 5]])
    .translate([0, fanAxis.y, fanAxis.z]);
}

export function fanCover(): Solid {
  const at = -HOUSING.half;
  const disc = turnedX([
    [21, GENERATOR.front + 0.02],
    [60, GENERATOR.front + 0.02],
    [66, at - 2],
    [COVER, at - 2],
    [COVER, at - 0.02],
    [65, at - 0.02],
    [59, GENERATOR.front + 2],
    [21, GENERATOR.front + 2],
  ]);
  // The bolts are outside the hole by which the fan goes out
  const bolts = [30, 150, 210, 330].map((angle) => union(
    cylinderX(9, at - 2, at - 0.02, { y: COVER + 3 }),
    hexNut(6).rotate([0, 0, 90]).translate([at - 2, COVER + 3, 0]),
  ).rotate([angle, 0, 0]));
  return union(disc, ...bolts).translate([0, fanAxis.y, fanAxis.z]);
}

/** Bolted in front of the housing: some of the air goes through the oil cooler, and leaves without the cylinders. */
export function coolerBox(): Solid {
  const { to, outer, inner, foot, top } = COOLER_BOX;
  const from = HOUSING.half + 0.02;
  const slope = 26;
  const outside = hull(
    boxBetween([from, foot, outer], [to, top - slope, inner]),
    boxBetween([from, foot, outer], [from + 30, top, inner]),
  );
  const hollow = hull(
    boxBetween([from - 1, foot + 1.6, outer + 1.6], [to - 1.6, top - slope - 1, inner - 1.6]),
    boxBetween([from - 1, foot + 1.6, outer + 1.6], [from + 29, top - 1.6, inner - 1.6]),
  );
  const outlet = boxBetween([to - 5, foot + 16, outer + 10], [to + 1, COOLER.top - 10, inner - 10]);
  const stand = boxBetween([COOLER.from - 1, foot - 1, -99], [COOLER.to + 1, foot + 2, -49]);
  return outside.subtract(union(hollow, outlet, stand));
}

/** Around the cylinders of a bank, seen from its head: the air has to go down between the fins. */
export function cylinderJacket(): Solid {
  const { half, narrow, step, wall, inner, outer, top, leg, skirt } = JACKET;
  /** Wider around the head than around the cylinders, which leaves room for the flywheel. */
  const STEPS = [[narrow, inner, step + wall], [half, step, outer]] as const;
  const [rear, front] = [-1, 1].map((side) => side * HOUSING.half - bankMiddle('right'));
  function hood(inset: number): Solid {
    const [near, far] = [inner + inset, outer - inset];
    const foot = boxBetween([(rear ?? 0) + inset, leg, near], [(front ?? 0) - inset, leg + 4 - inset / 4, far]);
    return union(...STEPS.map(([wide, from, to]) => {
      const [low, high] = [Math.max(from, near), Math.min(to, far)];
      const roof = boxBetween([-wide + inset, top - 4, low], [wide - inset, top - inset, high]);
      const walls = boxBetween([-wide + inset, skirt - Math.sign(inset), low], [wide - inset, top - 2, high]);
      return union(hull(foot, roof), walls);
    }));
  }
  const opening = boxBetween(
    [(rear ?? 0) + wall, leg - 4, inner + wall],
    [(front ?? 0) - wall, leg + 5, outer - wall],
  );
  // The spark plugs and the ports are outside, the crankcase holds the inner side
  const outwards = boxBetween([-half + wall, skirt - 1, outer - 5], [half - wall, 60, outer + 1]);
  const inwards = boxBetween([-narrow + wall, skirt - 1, inner - 1], [narrow - wall, 58, inner + 5]);
  const ends = boxBetween([-half - 1, skirt - 1, 236], [half + 1, 44, outer + 1]);
  return hood(0).subtract(union(hood(wall), opening, outwards, inwards, ends));
}

/** Of light alloy. The oil is poured through it: its neck ends on the right of the generator. */
export function generatorStand(): Solid {
  const { from, to, inner, outer, foot } = STAND;
  const [front, rear] = [to - 10, from + 14];
  const flange = boxBetween([from + 0.5, foot, inner + 0.5], [to - 0.5, foot + 9, outer - 0.5]);
  const column = hull(
    boxBetween([rear, foot + 8, inner + 8], [front, foot + 10, outer - 8]),
    boxBetween([rear, 178, fanAxis.z - 44], [front, 182, fanAxis.z + 44]),
  );
  const [way, neck] = [FILLER_WAY, FILLER_WAY.slice(2)];
  const cast = union(flange, column, drilled(neck, 17), collar(24, 0, 12))
    .subtract(union(cylinderX(GENERATOR.radius, from - 1, to + 1, fanAxis), drilled(way, FILLER.radius)));
  const nuts = [from + 8, to - 8].flatMap((x) => [inner + 8, outer - 8].map((z) => (
    hexNut(6.5).translate([x, foot + 9.5, z]))));
  return union(cast, ...nuts, strap(), fillerCap());
}

const FILLER_WAY = [
  [FILLER.x, STAND.foot - 1, FILLER.z],
  [FILLER.x - 2, 118, 62],
  [FILLER.x - 8, 142, 100],
  [FILLER.x - 10, 182, 150],
] as const;

/** Square to the end of the neck. */
function collar(radius: number, from: number, to: number): Solid {
  const [, , , [x, y, z]] = FILLER_WAY;
  return cylinderY(radius, from, to).rotate([50, 0, 0]).translate([x, y, z]);
}

/** Black, with a bare lid. */
function fillerCap(): Solid {
  const cup = finish('painted-steel', union(collar(27, 12, 44), collar(31, 12, 15)));
  return union(cup, finish('aluminium', collar(29, 44, 54)));
}

/** Around the generator, tightened by one screw. */
function strap(): Solid {
  const { radius } = GENERATOR;
  const [from, to] = [-154, -142];
  const ring = cylinderX(radius + 1.6, from, to, fanAxis).subtract(cylinderX(radius + 0.05, from - 1, to + 1, fanAxis))
    .subtract(boxBetween([from - 1, 100, fanAxis.z - 80], [to + 1, 186, fanAxis.z + 80]));
  const ears = [-6, 3].map((z) => (
    boxBetween([from, fanAxis.y + radius + 0.5, fanAxis.z + z], [to, fanAxis.y + radius + 16, fanAxis.z + z + 3])));
  const screw = cylinderZ(3, fanAxis.z - 12, fanAxis.z + 14, { x: (from + to) / 2, y: fanAxis.y + radius + 9 });
  return finish('steel', union(ring, ...ears, screw));
}
