import { finish } from '../../../modelling/finish.ts';
import { cylinderX, sphere, turnedX, union, type Solid } from '../../../modelling/solid.ts';
import { facts } from '../facts.ts';
import { along } from './section.ts';

interface Bearing {
  bore: number;
  diameter: number;
  width: number;
}

/** Two rings with a groove, and balls between them that a cage keeps apart. */
function ballBearing({ bore, diameter, width }: Bearing, balls: number): Solid {
  const [inside, outside] = [bore / 2 + 0.04, diameter / 2];
  const middle = (inside + outside) / 2;
  const ball = (outside - inside) * 0.31;
  const land = ball * 0.45;
  const [from, to] = [-width / 2, width / 2];
  const rings = union(
    ring(outside, middle + land, from, to),
    ring(middle - land, inside, from, to),
  );
  const cage = finish('steel', ring(middle + ball * 0.25, middle - ball * 0.25, -ball * 0.75, ball * 0.75));
  const spheres = Array.from({ length: balls }, (_, i) => sphere(ball)
    .translate([0, middle, 0]).rotate([(i * 360) / balls, 0, 0]));
  return union(rings, cage, finish('polished-steel', union(...spheres)));
}

/** Drawn once, for the end of both shafts. */
export function shaftBearing(): Solid {
  return ballBearing({
    bore: facts.shaftBearingBore.value,
    diameter: facts.shaftBearingDiameter.value,
    width: facts.shaftBearingWidth.value,
  }, 8);
}

export function largeBearing(): Solid {
  return ballBearing({
    bore: facts.largeBearingBore.value,
    diameter: facts.largeBearingDiameter.value,
    width: facts.largeBearingWidth.value,
  }, 18).translate([LARGE_BEARING, 0, 0]);
}

export function smallBearing(): Solid {
  return ballBearing({
    bore: facts.smallBearingBore.value,
    diameter: facts.smallBearingDiameter.value,
    width: facts.smallBearingWidth.value,
  }, 11).translate([SMALL_BEARING, 0, 0]);
}

const LARGE_BEARING = along(592);
const SMALL_BEARING = along(863);

/** Rollers between the shaft and an outer ring. The shaft itself is the inner one. */
function rollerBearing([inside, outside]: readonly [number, number], from: number, to: number, rollers: number): Solid {
  const thickness = (outside - inside) * 0.62;
  const middle = inside + 0.05 + thickness / 2;
  const cup = turnedX([
    [outside, from],
    [outside, to],
    [inside + 0.8, to],
    [inside + 0.8, to - 1.2],
    [inside + thickness + 0.1, to - 1.2],
    [inside + thickness + 0.1, from + 1.2],
    [inside + 0.8, from + 1.2],
    [inside + 0.8, from],
  ]);
  const cage = finish('steel', ring(middle + 0.5, middle - 0.5, from + 1.4, to - 1.4));
  const roller = finish('polished-steel', cylinderX(thickness / 2, from + 1.8, to - 1.8, { y: middle }));
  return union(cup, cage, ...Array.from({ length: rollers }, (_, i) => roller.rotate([(i * 360) / rollers, 0, 0])));
}

export function primaryRollers(): Solid {
  return rollerBearing([12.5, 20], along(529), along(556), 14);
}

export function secondaryRollers(): Solid {
  const [bore, diameter] = [facts.rollerBearingBore.value, facts.rollerBearingDiameter.value];
  return rollerBearing([bore / 2, diameter / 2], along(572), along(572) + facts.shaftBearingWidth.value, 15);
}

function ring(outside: number, inside: number, from: number, to: number): Solid {
  return cylinderX(outside, from, to).subtract(cylinderX(inside, from - 1, to + 1));
}
