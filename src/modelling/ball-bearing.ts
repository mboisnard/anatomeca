import { finish } from './finish.ts';
import { cylinderX, sphere, union, type Solid } from './solid.ts';

interface Bearing {
  bore: number;
  diameter: number;
  width: number;
}

/** Two rings with a groove, and balls between them that a cage keeps apart. The middle of its width is at x = 0. */
export function ballBearing({ bore, diameter, width }: Bearing, balls: number): Solid {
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

function ring(outside: number, inside: number, from: number, to: number): Solid {
  return cylinderX(outside, from, to).subtract(cylinderX(inside, from - 1, to + 1));
}
