import { CatmullRomCurve3, Vector3 } from 'three';
import { fromTriangles, type Point, type Solid } from './solid.ts';

interface Tube {
  radius: number;
  /** Pieces along the whole length, and around it. */
  steps: number;
  sides: number;
}

/** The smooth line through the given points, cut into equal pieces. */
export function smoothLine(through: readonly Point[], pieces: number): Point[] {
  return curveOf(through).getSpacedPoints(pieces).map(({ x, y, z }): Point => [x, y, z]);
}

function curveOf(through: readonly Point[]): CatmullRomCurve3 {
  return new CatmullRomCurve3(through.map((point) => new Vector3(...point)), false, 'centripetal');
}

/** A hose, a lead or a wire: it goes smoothly through the given points. */
export function tube(through: readonly Point[], { radius, steps, sides }: Tube): Solid {
  const curve = curveOf(through);
  const { normals, binormals } = curve.computeFrenetFrames(steps, false);
  const rings = normals.map((normal, step) => {
    const center = curve.getPointAt(step / steps);
    const across = binormals[step] ?? new Vector3();
    return Array.from({ length: sides }, (_, side) => {
      const angle = (side / sides) * 2 * Math.PI;
      return center.clone()
        .addScaledVector(normal, radius * Math.cos(angle))
        .addScaledVector(across, radius * Math.sin(angle));
    });
  });
  const points = [...rings.flat(), curve.getPointAt(0), curve.getPointAt(1)];
  const [start, end] = [rings.length * sides, rings.length * sides + 1];

  const triangles = Array.from({ length: sides }, (_, side) => {
    const next = (side + 1) % sides;
    const last = steps * sides;
    const wall = Array.from({ length: steps }, (__, step) => {
      const [a, b] = [step * sides + side, step * sides + next];
      return [[a, b, a + sides], [b, b + sides, a + sides]];
    }).flat();
    return [...wall, [start, next, side], [end, last + side, last + next]];
  }).flat();
  return fromTriangles(points.map(({ x, y, z }): Point => [x, y, z]), triangles);
}

/** In millimetres. */
export interface Coil {
  /** Outside. */
  radius: number;
  /** Diameter of the wire. */
  wire: number;
  height: number;
  turns: number;
  /** Flat pieces along one turn, and around the wire: fewer for a spring that is there in many copies. */
  facets?: readonly [along: number, around: number];
}

/** A wire wound around the vertical axis, resting on y = 0. */
export function coilY({ radius, wire, height, turns, facets: [along, around] = [18, 8] }: Coil): Solid {
  const steps = Math.round(turns * along);
  const through = Array.from({ length: steps + 1 }, (_, i): Point => {
    const angle = (i / along) * 2 * Math.PI;
    const middle = radius - wire / 2;
    return [middle * Math.cos(angle), wire / 2 + (height - wire) * (i / steps), middle * Math.sin(angle)];
  });
  return tube(through, { radius: wire / 2, steps, sides: around });
}
