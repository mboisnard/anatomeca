import { toDegrees } from '../../../core/angle.ts';
import { hexNut } from '../../../modelling/fasteners.ts';
import { finish } from '../../../modelling/finish.ts';
import { barSkin, blend, pipeSkin } from '../../../modelling/skin.ts';
import {
  boxBetween,
  casting,
  cylinderY,
  cylinderZ,
  drilled,
  hull,
  lighter,
  turnedY,
  union,
  type Point,
  type Solid,
} from '../../../modelling/solid.ts';
import { smoothLine } from '../../../modelling/tube.ts';
import { facts } from '../facts.ts';
import { bankLean, bankMiddle, type Bank } from '../layout.ts';
import { EXHAUST_PORT, exhaustRunner, TURBO, turbochargerLean } from '../turbochargers.ts';
import { onSide } from './on-bank.ts';

/** The figure of p. 73 and the section of p. 75 of the course: two cylinders share each half of the manifold. */
const RADIUS = 12.5;
const WALL = 3.7;
const PLATE = 9;
const RANKS = [0, 1, 2, 3];
const { foot, axis } = TURBO;

/** The way of the exhaust on the left bank, from the middle of this bank. */
function runner(rank: number): Point[] {
  return exhaustRunner('left', rank).map(([x, y, z]): Point => [x - bankMiddle('left'), y, z]);
}

/** Leans with the left bank what is drawn upright. */
function onHead(solid: Solid): Solid {
  return solid.rotate([toDegrees(bankLean('left')), 0, 0]);
}

/** Leans with the turbocharger what is drawn along its shaft. */
function onTurbo(solid: Solid): Solid {
  return solid.rotate([toDegrees(turbochargerLean), 0, 0]).translate([0, axis.y, axis.z]);
}

/** On the face of the head: one plate for each cylinder, with two studs. */
function plates(): { cast: Solid; nuts: Solid } {
  const { up, out } = EXHAUST_PORT;
  const middles = RANKS.map((rank) => (rank - 1.5) * facts.cylinderSpacing.value);
  const [from, to] = [out - PLATE, out - 0.05];
  const cast = union(...middles.map((x) => hull(
    cylinderZ(20, from, to, { x: x - 8, y: up }),
    cylinderZ(20, from, to, { x: x + 8, y: up }),
    ...[-1, 1].map((side) => cylinderZ(8, from, to, { x: x + side * 33, y: up - 10 })),
  )));
  const nuts = union(...middles.flatMap((x) => [-1, 1].map((side) => (
    hexNut(7).rotate([-90, 0, 0]).translate([x + side * 34, up - 10, from])))));
  return { cast: onHead(cast), nuts: onHead(nuts) };
}

function exhaustManifold(bank: Bank): Solid {
  const lines = RANKS.map((rank) => smoothLine(runner(rank), 10));
  const ends = [-14, 14].map((aside) => {
    const [, y, z] = pointOnTurbo(foot.x + aside);
    return [foot.x + aside, y, z] as const;
  });
  const skin = blend(
    7,
    ...lines.map((line) => pipeSkin(line, RADIUS + WALL)),
    ...ends.map((end) => barSkin(end, [end[0], end[1] - 14, end[2] + 6], RADIUS + WALL + 2)),
  );
  const rough = lighter(casting(skin, [[-176, 200, 60], [176, 330, 190]], 6), 2);
  const { cast, nuts } = plates();
  const top = -foot.below - 0.05;
  const collar = onTurbo(cylinderY(foot.radius, top - 7, top, { x: foot.x }));
  const clamp = onTurbo(turnedY([
    [foot.radius + 0.2, top - 6],
    [foot.radius + 5, top - 6],
    [foot.radius + 5, top + 6],
    [foot.radius + 0.2, top + 6],
  ]).translate([foot.x, 0, 0]).add(hull(...[4, 16].map((x) => (
    cylinderZ(5, -4, 4, { x: foot.x - foot.radius - x, y: top }))))));
  const { up, out } = EXHAUST_PORT;
  const face = onHead(boxBetween([-300, up - 80, out - 0.05], [300, up + 80, out + 200]));
  const above = onTurbo(boxBetween([-300, top, -200], [300, 300, 200]));
  // They narrow within the plates, before the pipes start
  const ports = RANKS.flatMap((rank) => {
    const x = (rank - 1.5) * facts.cylinderSpacing.value;
    return onHead(hull(...[-1, 1].map((side) => (
      cylinderZ(EXHAUST_PORT.radius, out - PLATE + 2, out + 1, { x: x + side * EXHAUST_PORT.along, y: up })))));
  });
  const ways = union(...ports, ...lines.map((line) => drilled(line, RADIUS)));
  return onSide(bank, union(rough, cast, collar)
    .subtract(finish('machined-aluminium', union(face, above)))
    .subtract(ways)
    .add(finish('steel', union(nuts, clamp))));
}

/** The foot of the turbocharger, above its middle. */
function pointOnTurbo(x: number): Point {
  const [cosine, sine] = [Math.cos(turbochargerLean), Math.sin(turbochargerLean)];
  return [x, axis.y - foot.below * cosine, axis.z - foot.below * sine];
}

export function rightExhaustManifold(): Solid {
  return exhaustManifold('right');
}

export function leftExhaustManifold(): Solid {
  return exhaustManifold('left');
}
