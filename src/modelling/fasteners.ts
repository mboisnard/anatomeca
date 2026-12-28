import { finish } from './finish.ts';
import { cylinderY, hull, plateX, union, type SidePoint, type Solid } from './solid.ts';

/** Steel fasteners, drawn upright on y = 0. Turn and move them to where they hold something. */

/** @param size radius of the washer, the rest follows */
export function hexNut(size: number): Solid {
  const corner = size * 0.78;
  const flats = hull(...Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * 2 * Math.PI;
    return cylinderY(0.6, 0, size * 0.75, { x: corner * Math.cos(angle), z: corner * Math.sin(angle) });
  }));
  return finish('steel', union(cylinderY(size, -0.5, size * 0.2), flats, cylinderY(size * 0.42, 0, size * 1.15)));
}

/** A round head with a hexagonal socket. */
export function socketScrew(size: number): Solid {
  const socket = hull(...Array.from({ length: 6 }, (_, i) => {
    const angle = (i / 6) * 2 * Math.PI;
    return cylinderY(0.2, size * 0.35, size + 1, { x: size * 0.5 * Math.cos(angle), z: size * 0.5 * Math.sin(angle) });
  }));
  return finish('steel', cylinderY(size, -0.5, size * 0.9).subtract(socket));
}

/** A hexagon along the main axis, given by the distance between its flats. */
export function hexagonX(flats: number, from: number, to: number): Solid {
  const corner = flats / Math.sqrt(3);
  const outline = Array.from({ length: 6 }, (_, i): SidePoint => {
    const angle = (i / 6) * 2 * Math.PI;
    return [corner * Math.sin(angle), corner * Math.cos(angle)];
  });
  return hull(plateX(outline, from + 0.6, to - 0.6), plateX(outline.map(([z, y]) => [z * 0.94, y * 0.94]), from, to));
}
