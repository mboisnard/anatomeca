import { plateX, union, type SidePoint, type Solid } from './solid.ts';

/** In millimetres. */
interface ChainLink {
  /** From one pin to the next. */
  pitch: number;
  /** Half the height of a plate, at its ends. */
  height: number;
  /** From the middle of the chain to the inside, then to the outside of a plate. */
  inside: number;
  outside: number;
  pin: number;
}

/**
 * One link of a chain: two plates, and the pin that joins it to the next one. It is drawn upright around its middle,
 * with as few faces as the eye allows, since a chain has more than a hundred.
 */
export function chainLink({ pitch, height, inside, outside, pin }: ChainLink): Solid {
  const [end, tip] = [pitch / 2, pitch / 2 + height];
  const outline: SidePoint[] = [
    [height, end],
    [0, tip],
    [-height, end],
    [-height, -end],
    [0, -tip],
    [height, -end],
  ];
  return union(
    plateX(outline, inside, outside),
    plateX(outline, -outside, -inside),
    pinX(pin, outside, end),
  );
}

/** Four sides are enough for what is seen between two plates. */
function pinX(radius: number, half: number, y: number): Solid {
  return plateX([[0, y + radius], [radius, y], [0, y - radius], [-radius, y]], -half, half);
}

interface Sprocket {
  teeth: number;
  /** Where the middles of the pins run. */
  radius: number;
  /** Of what lies in a gap. */
  roller: number;
  /** Where one of its gaps is around the shaft, in radians from the top. */
  gapAt: number;
}

/** A wheel whose teeth stand between the pins of a chain. */
export function chainSprocket({ teeth, radius, roller, gapAt }: Sprocket, from: number, to: number): Solid {
  const pitch = (2 * Math.PI) / teeth;
  const depth = roller + 0.25;
  const outline = Array.from({ length: teeth }, (_, i) => {
    const gap = gapAt + i * pitch;
    const corners = [
      [-0.42, radius + depth * 0.9],
      [-0.2, radius - depth * 0.8],
      [0, radius - depth],
      [0.2, radius - depth * 0.8],
      [0.42, radius + depth * 0.9],
    ] as const;
    return corners.map(([share, distance]): SidePoint => (
      [distance * Math.sin(gap + share * pitch), distance * Math.cos(gap + share * pitch)]));
  }).flat();
  return plateX(outline, from, to);
}
