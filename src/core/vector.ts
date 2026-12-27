export type Vector = readonly [x: number, y: number, z: number];

export function cross([ax, ay, az]: Vector, [bx, by, bz]: Vector): Vector {
  return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
}

export function scale([x, y, z]: Vector, factor: number): Vector {
  return [x * factor, y * factor, z * factor];
}

export function add([ax, ay, az]: Vector, [bx, by, bz]: Vector): Vector {
  return [ax + bx, ay + by, az + bz];
}

export function dot([ax, ay, az]: Vector, [bx, by, bz]: Vector): number {
  return ax * bx + ay * by + az * bz;
}

export function normalize(vector: Vector): Vector {
  return scale(vector, 1 / Math.hypot(...vector));
}

/** The turn that brings the x and y axes onto two directions at right angles, each of length 1. */
export function rotationTo(x: Vector, y: Vector): { axis: Vector; angle: number } {
  const z = cross(x, y);
  // Each row is the same quaternion (w, x, y, z) times one of its own terms: the row of the largest term is the safest
  const rows = [
    [1 + x[0] + y[1] + z[2], y[2] - z[1], z[0] - x[2], x[1] - y[0]],
    [y[2] - z[1], 1 + x[0] - y[1] - z[2], x[1] + y[0], z[0] + x[2]],
    [z[0] - x[2], x[1] + y[0], 1 - x[0] + y[1] - z[2], y[2] + z[1]],
    [x[1] - y[0], z[0] + x[2], y[2] + z[1], 1 - x[0] - y[1] + z[2]],
  ] as const;
  const [w, i, j, k] = rows.reduce((best, row) => (Math.hypot(...row) > Math.hypot(...best) ? row : best));
  const sine = Math.hypot(i, j, k);
  return { axis: sine === 0 ? [1, 0, 0] : scale([i, j, k], 1 / sine), angle: 2 * Math.atan2(sine, w) };
}
