import { fromTriangles, turnedX, union, type Point, type Solid } from '../../../modelling/solid.ts';

interface BevelGear {
  teeth: number;
  /** Of the wheel it meshes with: together they decide the cone. */
  mate: number;
  /** From the point where both axes meet to the outer end of the teeth, in millimetres. */
  cone: number;
  /** Of the teeth, along the cone. */
  face: number;
  /** Closes the back of the wheel, from the point where the axes meet. */
  back: number;
}

/** What a tooth leaves free in its gap, on each side, in modules. */
const PLAY = 0.05;

/**
 * A wheel for crossing axes that meet at the origin. It is on the main axis, one of its teeth at the top. Its teeth
 * get smaller towards the origin, so that they all roll on the same point.
 */
export function bevelGear({ teeth, mate, cone, face, back }: BevelGear): Solid {
  const pitch = Math.atan(teeth / mate);
  const module = (2 * Math.sin(pitch) * cone) / teeth;
  function place(scale: number, height: number, side: number): Point {
    // Up a tooth is square to the cone
    const radius = (cone * Math.sin(pitch) + height * module * Math.cos(pitch)) * scale;
    const axial = (cone * Math.cos(pitch) - height * module * Math.sin(pitch)) * scale;
    const angle = (side * module * scale) / radius;
    return [axial, radius * Math.cos(angle), radius * Math.sin(angle)];
  }
  const inner = (cone - face) / cone;
  const flanks = [[-1.3, 1.22], [0, Math.PI / 4 - PLAY], [0.5, 0.58 - PLAY], [0.85, 0.36 - PLAY]] as const;
  function outline(scale: number): Point[] {
    return [
      ...flanks.map(([height, half]) => place(scale, height, half)),
      ...flanks.toReversed().map(([height, half]) => place(scale, height, -half)),
    ];
  }
  const tooth = loft(outline(1), outline(inner));
  const [axial, radius] = place(1, -1, 0);
  const [innerAxial, innerRadius] = place(inner, -1, 0);
  const body = turnedX([[0, innerAxial], [innerRadius, innerAxial], [radius, axial], [radius, back], [0, back]]);
  return union(body, ...Array.from({ length: teeth }, (_, i) => tooth.rotate([(i * 360) / teeth, 0, 0])));
}

/** Joins two outlines with the same number of points. */
function loft(outer: readonly Point[], inner: readonly Point[]): Solid {
  const count = outer.length;
  const sides = outer.flatMap((_, i) => {
    const next = (i + 1) % count;
    return [[i, next, count + next], [i, count + next, count + i]];
  });
  const caps = outer.slice(2).flatMap((_, i) => [[0, i + 2, i + 1], [count, count + i + 1, count + i + 2]]);
  return fromTriangles([...outer, ...inner], [...sides, ...caps]);
}
