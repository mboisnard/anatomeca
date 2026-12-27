import type { Point, Skin } from './solid.ts';

/** Skins to blend into a casting. Each returns the distance to its surface, negative inside. */
export function boxSkin(center: Point, halfSize: Point, radius: number): Skin {
  return (x, y, z) => {
    const [a, b, c] = [
      Math.abs(x - center[0]) - halfSize[0] + radius,
      Math.abs(y - center[1]) - halfSize[1] + radius,
      Math.abs(z - center[2]) - halfSize[2] + radius,
    ];
    return lengthOf(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - radius;
  };
}

/** A round bar with spherical ends. */
export function barSkin(from: Point, to: Point, radius: number): Skin {
  const axis = [to[0] - from[0], to[1] - from[1], to[2] - from[2]] as const;
  const squared = axis[0] ** 2 + axis[1] ** 2 + axis[2] ** 2;

  return (x, y, z) => {
    const [a, b, c] = [x - from[0], y - from[1], z - from[2]];
    const t = Math.min(1, Math.max(0, (a * axis[0] + b * axis[1] + c * axis[2]) / squared));
    return lengthOf(a - t * axis[0], b - t * axis[1], c - t * axis[2]) - radius;
  };
}

/** A bent pipe through the given points, whose radius goes evenly from one end to the other. */
export function pipeSkin(through: readonly Point[], [start, end]: readonly [number, number]): Skin {
  const pieces = through.slice(1).map((to, i) => {
    const middle = (i + 0.5) / (through.length - 1);
    return barSkin(through[i] ?? to, to, start + (end - start) * middle);
  });
  return (x, y, z) => Math.min(...pieces.map((piece) => piece(x, y, z)));
}

/** The skins melted together, with fillets of about this radius. */
export function blend(fillet: number, ...skins: readonly Skin[]): Skin {
  return (x, y, z) => skins.reduce((distance, skin) => {
    const other = skin(x, y, z);
    const overlap = Math.max(fillet - Math.abs(distance - other), 0) / fillet;
    return Math.min(distance, other) - (overlap ** 2 * fillet) / 4;
  }, Infinity);
}

/** Called millions of times for one casting, where Math.hypot is several times slower. */
function lengthOf(x: number, y: number, z: number): number {
  return Math.sqrt(x * x + y * y + z * z);
}
