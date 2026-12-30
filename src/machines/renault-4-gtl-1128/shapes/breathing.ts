import { hexNut, socketScrew } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, pipeSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  coneX,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  plateX,
  roundedBox,
  turnedY,
  union,
  type Point,
  type SidePoint,
  type Skin,
  type Solid,
} from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { cylinderPosition, HEAD_FACE } from '../layout.ts';
import {
  AIR_FILTER,
  CARBURETTOR,
  EXHAUST_LOG,
  EXHAUST_OUTLET,
  INLET_LEGS,
  INLET_RUNNER,
  MANIFOLD_NUTS,
  MANIFOLD_RADIUS,
  portCenter,
} from '../passages.ts';
import { MANIFOLD_FACE } from '../stations.ts';
import { EXHAUST_PORT } from './head.ts';
import { SLIVER } from './outline.ts';

const FLANGE = 11;
const WALL = 4.5;

/**
 * The plates that lie on the head, along the engine then up from the joint face of the head. Read on photo J of the
 * FIA form: saw cuts part them, so that the hot ones can grow. The other half is the same, seen in a mirror.
 */
const PLATES: readonly (readonly SidePoint[])[] = [
  [[-177, 47], [-154, 48], [-126.5, 59], [-114.5, 25], [-121, 9.5], [-136.5, 4], [-157, 11], [-177, 21]],
  [[-124.5, 59.5], [-99, 69], [-39, 69], [-33, 49.7], [-55.4, 14.5], [-77.6, 26], [-112.6, 26]],
];
const MIDDLE_PLATE: readonly SidePoint[] = [
  [-31, 48],
  [31, 48],
  [53.5, 12.3],
  [36, 12.3],
  [30, 4],
  [-30, 4],
  [-36, 12.3],
  [-53.5, 12.3],
];

function plate(outline: readonly SidePoint[], mirrored = false): Solid {
  const side = mirrored ? -1 : 1;
  const points = outline.map(([x, up]): SidePoint => [side * x, HEAD_FACE + up]);
  // A plate across x, turned to lie on the side of the head: its z becomes x
  return plateX(mirrored ? points.toReversed() : points, 0, FLANGE)
    .rotate([0, 90, 0])
    .translate([0, 0, MANIFOLD_FACE]);
}

/** The cylinders that share a pipe. */
const INLET_PAIRS = [[4, 3], [1, 2]] as const;

/** Where a pipe opens on two ports, it is wider: the wall goes around both. */
function mouthSkins(): Skin[] {
  const { y } = portCenter('exhaust', 2);
  const middle = [-18, 18].map((x): Point => [x, y - 1, MANIFOLD_FACE - 13]);
  const pairs = INLET_PAIRS.map((pair) => pair.map((cylinder): Point => {
    const port = portCenter('inlet', cylinder);
    return [port.x, port.y, MANIFOLD_FACE - 13];
  }));
  return [middle, ...pairs].map(([from = [0, 0, 0], to = from]) => barSkin(from, to, 18));
}

/** Inside the pipes, from the ports to the carburettor and to the exhaust pipe. */
function inside(): Solid {
  const bounds = [[-190, HEAD_FACE - 30, -200], [200, HEAD_FACE + 90, MANIFOLD_FACE + 1]] as const;
  const { inlet, exhaust } = MANIFOLD_RADIUS;
  const pipes = casting(
    (x, y, z) => Math.min(
      blend(6, ...INLET_LEGS.map((leg) => pipeSkin(leg, inlet)), pipeSkin(INLET_RUNNER, inlet))(x, y, z),
      blend(6, ...EXHAUST_LOG.map((way) => pipeSkin(way, exhaust)))(x, y, z),
    ),
    bounds,
    3.5,
  );
  const [face, back] = [MANIFOLD_FACE + 1, MANIFOLD_FACE - FLANGE - 6];
  const inletMouths = INLET_PAIRS.map((pair) => {
    const [ports, side] = [pair.map((cylinder) => portCenter('inlet', cylinder)), Math.sign(cylinderPosition(pair[0]))];
    const radius = facts.inletPortDiameter.value / 2;
    return union(
      ...ports.map((at) => cylinderZ(radius, MANIFOLD_FACE - FLANGE, face, at)),
      hull(
        ...ports.map((at) => cylinderZ(radius - 2, MANIFOLD_FACE - FLANGE - 1, MANIFOLD_FACE - FLANGE + 2, at)),
        cylinderZ(inlet - 1, back - 16, back - 15, { x: side * 84.3, y: HEAD_FACE + 49 }),
      ),
    );
  });
  const ends = [4, 1].map((cylinder) => {
    const { x, y } = portCenter('exhaust', cylinder);
    return hull(
      ...[-1, 1].map((side) => (
        cylinderZ(EXHAUST_PORT.radius, MANIFOLD_FACE - 4, face, { x: x + side * EXHAUST_PORT.straight, y }))),
      cylinderZ(exhaust - 1, back - 1, back, { x, y }),
    );
  });
  const { y } = portCenter('exhaust', 2);
  const middle = hull(
    ...[-1, 1].map((side) => cylinderZ(EXHAUST_PORT.radius + 1, MANIFOLD_FACE - 6, face, { x: side * 22.5, y })),
    cylinderZ(exhaust - 1, back - 5, back - 4, { x: 0, y: y - 3 }),
  );
  return union(pipes, ...inletMouths, ...ends, middle);
}

/** Drawn as one casting: it comes off the engine in one piece. */
export function manifold(): Solid {
  const { inlet, exhaust } = MANIFOLD_RADIUS;
  const skin = blend(
    6,
    ...INLET_LEGS.map((leg) => pipeSkin(leg, inlet + WALL)),
    pipeSkin(INLET_RUNNER, inlet + WALL),
    ...EXHAUST_LOG.map((way) => pipeSkin(way, exhaust + WALL)),
    ...mouthSkins(),
  );
  const { x, z, face } = CARBURETTOR;
  const pipes = casting(skin, [[-200, HEAD_FACE - 40, -190], [220, HEAD_FACE + 100, MANIFOLD_FACE + 6]], 3.6)
    .subtract(boxBetween([-300, 0, MANIFOLD_FACE], [300, 400, 0]))
    .subtract(boxBetween([-300, face, -300], [300, 400, 0]));
  const riser = hull(
    cylinderY(19, face - 30, face - 10, { x, z }),
    lozenge(face - 9, face),
  );
  const outlet = EXHAUST_OUTLET;
  const turn = (Math.atan2(-outlet.towards[2], outlet.towards[0]) * 180) / Math.PI;
  function atOutlet(solid: Solid): Solid {
    return solid.rotate([0, turn, 0]).translate([...outlet.at]);
  }
  const outletFlange = atOutlet(union(
    hull(cylinderX(25, -9, 0), ...[-1, 1].map((side) => cylinderX(9, -9, 0, { y: side * 34 }))),
  ));
  const bore = union(
    inside(),
    cylinderY(facts.carburettorOutlet.value / 2, face - 26, face + 1, { x, z }),
    atOutlet(cylinderX(facts.exhaustOutletDiameter.value / 2, -7, 60)),
    atOutlet(coneX([exhaust - 1, facts.exhaustOutletDiameter.value / 2], -22, -6)),
    // Past the outlet there is only the pipe of the car
    atOutlet(boxBetween([0, -60, -60], [80, 60, 60])),
  );
  const body = union(
    pipes,
    riser,
    outletFlange,
    ...PLATES.flatMap((outline) => [plate(outline), plate(outline, true)]),
    plate(MIDDLE_PLATE),
  ).subtract(bore)
    .subtract(union(...[-1, 1].map((side) => (
      cylinderY(3.9, face - 9.5, face + 1, { x, z: z + side * CARBURETTOR.studs })))))
    .subtract(union(...MANIFOLD_NUTS.map(([along, up]) => (
      cylinderZ(4.4, MANIFOLD_FACE - FLANGE - 1, 0, { x: along, y: HEAD_FACE + up })))));
  const studs = [
    ...MANIFOLD_NUTS.map(([along, up], i) => {
      // Six ordinary nuts, and two that take an Allen key where a spanner has no room
      const nut = i === 2 || i === 5 ? socketScrew(7) : hexNut(7);
      return union(
        nut.rotate([-90, 0, 0]).translate([along, HEAD_FACE + up, MANIFOLD_FACE - FLANGE]),
        cylinderZ(3.6, MANIFOLD_FACE - FLANGE - 1, MANIFOLD_FACE + 14, { x: along, y: HEAD_FACE + up }),
      );
    }),
    ...[-1, 1].map((side) => atOutlet(cylinderX(4, -9, 26, { y: side * 34 }))),
  ];
  return union(lighter(body, SLIVER), finish('steel', union(...studs)));
}

/** The seat of the carburettor, with its two studs across the engine. */
function lozenge(from: number, to: number): Solid {
  const { x, z, studs } = CARBURETTOR;
  return hull(
    cylinderY(25, from, to, { x, z }),
    ...[-1, 1].map((side) => cylinderY(10, from, to, { x, z: z + side * studs })),
  );
}

/** From the seat up to the air filter. Simplified outside: photo H shows it from below, photo D from the side. */
export function carburettor(): Solid {
  const { x, z, face, top, studs } = CARBURETTOR;
  const bore = facts.carburettorOutlet.value / 2;
  const spacer = finish('black-plastic', lozenge(face, face + 6));
  const base = lozenge(face + 6, face + 14);
  const barrel = union(
    cylinderY(21, face + 12, top - 24, { x, z }),
    hull(cylinderY(21, top - 28, top - 24, { x, z }), cylinderY(29, top - 12, top, { x, z })),
  );
  const bowl = union(
    roundedBox([x + 14, face + 40, z - 27], [x + 62, face + 84, z + 27], 8),
    roundedBox([x - 26, face + 84, z - 30], [x + 65, face + 92, z + 30], 3),
    // Where the petrol comes in
    cylinderX(4.5, x + 55, x + 80, { y: face + 72, z: z + 12 }),
  );
  const pump = union(
    cylinderZ(17, z - 40, z - 18, { x: x - 4, y: face + 56 }),
    cylinderZ(20, z - 36, z - 32, { x: x - 4, y: face + 56 }),
  );
  const choke = union(
    cylinderX(15, x - 46, x - 16, { y: face + 66, z: z - 4 }),
    cylinderX(18, x - 40, x - 36, { y: face + 66, z: z - 4 }),
  );
  const { y: shaftY } = { y: face + 20 };
  const lever = union(
    cylinderZ(4, z - 40, z + 34, { x, y: shaftY }),
    hull(
      cylinderZ(8, z - 39, z - 36, { x, y: shaftY }),
      cylinderZ(5, z - 39, z - 36, { x: x - 34, y: shaftY + 16 }),
    ),
  );
  const throat = union(
    cylinderY(bore, face - 1, face + 40, { x, z }),
    // The narrow part, where the air goes faster and draws the petrol
    turnedY([
      [0, face + 39],
      [bore, face + 39],
      [facts.venturiDiameter.value / 2, face + 52],
      [bore + 2, face + 78],
      [bore + 2, top + 1],
      [0, top + 1],
    ]).translate([x, 0, z]),
  );
  const plateOpen = cylinderY(bore - 0.4, -0.8, 0.8).rotate([0, 0, 62]).translate([x, shaftY, z]);
  const nuts = [-1, 1].map((side) => finish('steel', union(
    hexNut(8).translate([x, face + 14, z + side * studs]),
    cylinderY(3.8, face - 9, face + 15, { x, z: z + side * studs }),
  )));
  return union(
    union(base, barrel, bowl, pump, choke).subtract(throat),
    spacer.subtract(throat),
    finish('steel', lever.subtract(cylinderY(bore - 0.5, face, face + 40, { x, z }))),
    finish('brass', union(plateOpen, cylinderZ(3.5, z - bore, z + bore, { x, y: shaftY }))),
    ...nuts,
  );
}

/** A black can above the carburettor. The paper that cleans the air is not drawn. */
export function airFilter(): Solid {
  const { x, z, top } = CARBURETTOR;
  const { radius, height, sheet, spout, mouth: mouthUp } = AIR_FILTER;
  function can(inset: number): Solid {
    return turnedY([
      [0, top + inset],
      [radius - 8 - inset, top + inset],
      [radius - inset, top + 8],
      [radius - inset, top + height - 8],
      [radius - 8 - inset, top + height - inset],
      [0, top + height - inset],
    ]);
  }
  function mouth(inset: number): Solid {
    return hull(...[-1, 1].map((side) => cylinderX(13 - inset, -radius - spout - inset, -radius + 20, {
      y: top + mouthUp,
      z: side * 16,
    })));
  }
  const lid = finish('steel', union(hexNut(9).translate([0, top + height, 0])));
  return union(
    union(can(0), mouth(0)).subtract(union(can(sheet), mouth(sheet), cylinderY(20, top - 1, top + 5))),
    lid,
  ).translate([x, 0, z]);
}
