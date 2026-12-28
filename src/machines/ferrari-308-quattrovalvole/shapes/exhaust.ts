import { hexNut } from '../../../modelling/fasteners.ts';
import { cylinderX, cylinderY, hull, lighter, pressed, union, type Point, type Solid } from '../../../modelling/solid.ts';
import { tube } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { bankOf, ROWS, type Bank } from '../layout.ts';
import { COLLECTORS, exhaustTube, portCenter } from '../passages.ts';

/** Bent steel tubes. Their way is read on photos C and D of the FIA form, its drawing IV gives their ports. */
const TUBE = { outside: 20.5, inside: 17 };
const FLANGE = 10;
/** From the middle of a port to its two studs, along the engine. */
const STUD = 33;
const ELBOW = 22;

/** Turns outwards, from the face of the head, what is drawn upright at the origin. */
function onPort(cylinder: number, solid: Solid): Solid {
  return solid
    .rotate([bankOf(cylinder) === 'left' ? 135 : -135, 0, 0])
    .translate([...portCenter('exhaust', cylinder)]);
}

/** An opening with round ends, this much wider than declared. */
function opening(margin: number, from: number, to: number): Solid {
  const radius = facts.exhaustManifoldPortRadius.value;
  const along = facts.exhaustManifoldPortWidth.value / 2 - radius;
  return hull(...[-along, along].map((x) => cylinderY(radius + margin, from, to, { x })));
}

/** Round, because the tube leaves it on a slant: a flat end would be open on one side. */
function elbow(radius: number): Solid {
  return pressed([[0, ELBOW, 0]], radius);
}

/** The plate bolted to the head, with its nuts. */
function flange(cylinder: number): Solid {
  const plate = hull(
    ...[-STUD, STUD].map((x) => cylinderY(9, 0.1, FLANGE, { x })),
    opening(4, 0.1, FLANGE),
  );
  const cone = hull(opening(2, FLANGE - 1, FLANGE), elbow(TUBE.outside));
  const nuts = [-STUD, STUD].map((x) => lighter(hexNut(7.5), 0.4).translate([x, FLANGE, 0]));
  return onPort(cylinder, union(plate, cone, ...nuts));
}

function mouth(cylinder: number): Solid {
  return onPort(cylinder, hull(opening(0, -1, 0.2), elbow(TUBE.inside)));
}

/** Nobody looks inside: fewer faces will do there. */
function bend(cylinder: number, radius: number, [steps, sides]: readonly [number, number]): Solid {
  return tube(exhaustTube(cylinder).slice(1), { radius, steps, sides });
}

/** Four tubes end in one. */
function collector(bank: Bank, inset: number): Solid {
  const { meet, outlet } = COLLECTORS[bank];
  const direction = Math.sign(outlet[0] - meet[0]);
  const radius = facts.exhaustOutletDiameter.value / 2 + 2 - inset;
  function slice(size: number, [x, y, z]: Point, length: number): Solid {
    const ends = [x, x + direction * length].sort((a, b) => a - b);
    return cylinderX(size, ends[0] ?? x, ends[1] ?? x, { y, z });
  }
  const tubes = ROWS[bank].map((cylinder) => exhaustTube(cylinder).at(-1)).filter((end) => end !== undefined);
  // Outside, a collar covers the end of the tubes. Inside, the passages overlap: no wall is left between them
  const collar = inset > 0 ? 4 : 14;
  return union(
    hull(
      ...tubes.map(([x, y, z]) => slice(TUBE.outside + 1.5 - inset, [x - direction * collar, y, z], collar + 1)),
      slice(radius, meet, 1),
    ),
    slice(radius, meet, Math.abs(outlet[0] - meet[0]) + (inset > 0 ? 1 : 0)),
  );
}

const [OUTSIDE, INSIDE] = [[32, 16], [20, 9]] as const;

function manifold(bank: Bank): Solid {
  const row = ROWS[bank];
  const { outlet, meet } = COLLECTORS[bank];
  const [from, to] = [outlet[0], outlet[0] - Math.sign(outlet[0] - meet[0]) * 9].sort((a, b) => a - b);
  const [, y, z] = outlet;
  const ring = cylinderX(facts.exhaustOutletDiameter.value / 2 + 13, from ?? 0, to ?? 0, { y, z });
  const outside = row.flatMap((cylinder) => [flange(cylinder), bend(cylinder, TUBE.outside, OUTSIDE)]);
  const inside = row.flatMap((cylinder) => [mouth(cylinder), bend(cylinder, TUBE.inside, INSIDE)]);
  return union(...outside, collector(bank, 0), ring).subtract(union(...inside, collector(bank, 2)));
}

export function rightExhaustManifold(): Solid {
  return manifold('right');
}

export function leftExhaustManifold(): Solid {
  return manifold('left');
}
