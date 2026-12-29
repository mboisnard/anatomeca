import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, boxSkin, pipeSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderX,
  cylinderY,
  cylinderZ,
  hull,
  lighter,
  pressed,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine, tube } from '../../../modelling/tube.ts';
import { ROWS } from '../layout.ts';
import { intakePipe, PLENUM, portCenter, portFace, THROTTLE } from '../passages.ts';

/**
 * Outlines are measured on the cross section of the workshop manual, p. B1, on the front view of the American manual,
 * p. 65, and read on photos C to E and I of the FIA form.
 */
const PASSAGE = 20.5;
const WALL = 4.5;
const CELL = 5;
const FLANGE = 9;
/** Where the injectors stand, above the head. */
const INJECTORS = { z: 133, seat: 346 };

/** The four pipes of the left bank. Those of the right one are the same, turned by half a turn. */
export function intakeManifold(): Solid {
  const row = ROWS.left;
  const ports = row.map((cylinder) => portCenter('inlet', cylinder));
  const [, face, across] = ports[0] ?? [0, 0, 0];
  const pipes = row.map((cylinder) => smoothLine(intakePipe(cylinder), 14));
  const top = PLENUM.bottom - 0.2;
  const skin = blend(
    9,
    ...pipes.map((pipe) => pipeSkin(pipe, PASSAGE + WALL)),
    boxSkin([10, face + 3, across], [172, FLANGE - 2, 27], 4),
    boxSkin([0, top - 5, 57], [154, 7, 27], 4),
    boxSkin([10, INJECTORS.seat - 8, 121], [160, 6, 24], 4),
    ...ports.map(([x]) => barSkin([x, INJECTORS.seat - 4, INJECTORS.z], [x, face + 30, across + 6], 10)),
  );
  const { along, radius } = portFace('inlet');
  const inside = pipes.flatMap((pipe, i) => {
    const [[mouthX, , mouthZ] = [0, 0, 0], [x, y, z] = [0, 0, 0]] = [pipe[0], ports[i]];
    const turn = pipe.at(-3) ?? [x, y, z];
    const lobes = [-along, along].map((side) => cylinderY(radius, y - 9, y + 3, { x: x + side, z }));
    return [
      // It goes on into the port, which starts level: ending there would leave a wedge of metal between the two
      tube([[mouthX, top + 9, mouthZ], ...pipe.slice(0, -1)], { radius: PASSAGE, steps: 12, sides: 18 }),
      hull(cylinderY(PASSAGE, turn[1] - 1, turn[1], { x: turn[0], z: turn[2] }), ...lobes),
    ];
  });
  const injectors = ports.map(([x]) => union(
    cylinderY(9, INJECTORS.seat - 3, INJECTORS.seat + 7, { x, z: INJECTORS.z }),
    cylinderY(5.5, INJECTORS.seat, INJECTORS.seat + 26, { x, z: INJECTORS.z }),
    cylinderY(2.2, INJECTORS.seat, INJECTORS.seat + 40, { x, z: INJECTORS.z }),
  ));
  const between = ports.slice(1).map(([x], i) => (x + (ports[i]?.[0] ?? x)) / 2);
  const nuts = between.map((x) => hexNut(8).translate([x, face + FLANGE + 1, across]));
  return lighter(casting(skin, [[-185, face - 10, 15], [205, top + 10, 165]], CELL), 1)
    .subtract(union(boxBetween([-300, 0, 0], [300, face + 0.1, 300]), boxBetween([-300, top, 0], [300, 500, 300])))
    .subtract(finish('machined-aluminium', union(...inside)))
    .add(finish('steel', union(...injectors, ...nuts)));
}

function chest(inset: number): Solid {
  const { half, bottom, top } = PLENUM;
  const radius = 16;
  const [x, z] = [half.along - radius, half.across - radius];
  return pressed([-x, x].flatMap((along) => [-z, z].flatMap((across) => [bottom + 6, top - radius].map((y): Point => (
    [along, Math.max(y, bottom + radius), across])))), radius - inset);
}

/** The chamber above the engine, with the long ribs of its lid. */
export function plenum(): Solid {
  const { half, bottom, top } = PLENUM;
  const foot = hull(...[-1, 1].flatMap((end) => [-1, 1].map((side) => (
    cylinderY(10, bottom, bottom + 9, { x: end * (half.along - 8), z: side * (half.across - 6) })))));
  const ribs = [-66, -44, -22, 0, 22, 44, 66].map((z) => {
    function rib(from: number, to: number): Solid {
      return hull(...[-128, 128].map((x) => cylinderY(2.6, from, to, { x, z })));
    }
    // The paint is ground off their crest
    return rib(top - 4, top + 4.5).add(finish('machined-aluminium', rib(top + 4.4, top + 5)));
  });
  const holes = [...ROWS.left, ...ROWS.right].map((cylinder) => {
    const [x, , z] = intakePipe(cylinder)[0] ?? [0, 0, 0];
    return cylinderY(PASSAGE, bottom - 1, bottom + 12, { x, z });
  });
  const { x, y } = THROTTLE;
  const neck = hull(...[-30, 30].flatMap((along) => [y - 8, y + 26].map((up) => (
    cylinderZ(12, -half.across - 6, -half.across + 12, { x: x + along, y: up })))));
  const screws = [-150, -100, 0, 100, 150].flatMap((along) => [-1, 1].map((side) => (
    hexNut(5.5).translate([along, bottom + 9, side * (half.across - 2)]))));
  return union(chest(0), foot, neck, ...ribs)
    // Only the outside is painted
    .subtract(finish('aluminium', union(
      chest(5),
      ...holes,
      cylinderZ(THROTTLE.radius, -half.across - 10, -half.across + 20, { x, y }),
    )))
    .add(finish('steel', union(...screws.filter((screw) => Math.abs(screw.boundingBox().min[0]) > 50))));
}

/** One round plate for the eight cylinders, almost closed as at idle, on the shaft that the pedal turns. */
export function throttleBody(): Solid {
  const { x, y, plate, end, radius } = THROTTLE;
  const face = -PLENUM.half.across - 6.1;
  const flange = hull(...[-30, 30].flatMap((along) => [y - 8, y + 26].map((up) => (
    cylinderZ(12, face - 10, face, { x: x + along, y: up })))));
  const housing = union(
    flange,
    cylinderZ(radius + 6, end, face - 5, { x, y }),
    finish('machined-aluminium', cylinderZ(radius + 10, end, end + 9, { x, y })),
    cylinderX(9, x - 52, x + 52, { y, z: plate }),
    // Where the air of the idle speed comes in
    cylinderY(13, 0, 62).rotate([150, 0, 0]).translate([x, y, plate + 22]),
  ).subtract(finish('machined-aluminium', union(
    cylinderZ(radius, end - 1, face + 1, { x, y }),
    cylinderY(9, 20, 70).rotate([150, 0, 0]).translate([x, y, plate + 22]),
  )));
  const disc = cylinderZ(radius - 0.2, -1.2, 1.2).rotate([8, 0, 0]).translate([x, y, plate]);
  const shaft = cylinderX(4.5, x - 60, x + 60, { y, z: plate });
  const lever = hull(
    cylinderX(10, x + 56, x + 60, { y, z: plate }),
    cylinderX(6, x + 56, x + 60, { y: y - 26, z: plate - 12 }),
  );
  const nuts = [-34, 34].flatMap((along) => [y - 12, y + 30].map((up) => (
    hexNut(6).rotate([-90, 0, 0]).translate([x + along, up, face - 10]))));
  return union(housing, finish('brass', disc), finish('steel', union(shaft, lever, ...nuts)));
}
