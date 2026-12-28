import { cylinderX, union, type Solid } from './solid.ts';

/** Around the main axis. */
export function ring(outside: number, inside: number, from: number, to: number): Solid {
  return cylinderX(outside, from, to).subtract(cylinderX(inside, from - 1, to + 1));
}

/** The same solid at equal angles around the main axis, the first one where it was drawn. */
export function around(count: number, solid: Solid, first = 0): Solid {
  return union(...Array.from({ length: count }, (_, i) => solid.rotate([first + (i * 360) / count, 0, 0])));
}
