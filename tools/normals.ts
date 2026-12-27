/**
 * One normal per corner of each triangle. Two faces that meet at a wider angle than the crease keep a sharp edge. Each
 * face counts for its area: a fillet must not tilt the large flat face next to it, which would then show streaks.
 */
export function creasedNormals(positions: Float32Array, triangles: Uint32Array, crease: number): Float32Array {
  const faces = Array.from({ length: triangles.length / 3 }, (_, face) => faceNormal(positions, triangles, face));
  const around = new Map<number, Face[]>();
  triangles.forEach((vertex, corner) => {
    const face = faces[Math.floor(corner / 3)];
    if (face) around.set(vertex, [...(around.get(vertex) ?? []), face]);
  });

  const sharpest = Math.cos(crease);
  const normals = new Float32Array(triangles.length * 3);
  triangles.forEach((vertex, corner) => {
    const own = faces[Math.floor(corner / 3)];
    if (!own) return;
    const sum = (around.get(vertex) ?? [])
      .filter(({ unit }) => dot(unit, own.unit) >= sharpest)
      .reduce<Direction>(([x, y, z], { unit, area }): Direction => (
        [x + unit[0] * area, y + unit[1] * area, z + unit[2] * area]), [0, 0, 0]);
    const length = Math.hypot(...sum) || 1;
    normals.set(sum.map((value) => value / length), corner * 3);
  });
  return normals;
}

type Direction = readonly [number, number, number];

interface Face {
  unit: Direction;
  area: number;
}

function dot(a: Direction, b: Direction): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

function faceNormal(positions: Float32Array, triangles: Uint32Array, face: number): Face {
  const [a, b, c] = [cornerAt(0), cornerAt(1), cornerAt(2)];
  const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const normal: Direction = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
  const area = Math.hypot(...normal);
  return { unit: area ? [normal[0] / area, normal[1] / area, normal[2] / area] : [0, 0, 0], area };

  function cornerAt(corner: number): Direction {
    const start = (triangles[face * 3 + corner] ?? 0) * 3;
    return [positions[start] ?? 0, positions[start + 1] ?? 0, positions[start + 2] ?? 0];
  }
}
