import { turnedY, type Solid } from './solid.ts';

/** In millimetres. The length goes from the face of the head to the tip of the stem. */
interface PoppetValve {
  headDiameter: number;
  stemDiameter: number;
  length: number;
  /** Flat faces around it: fewer for a valve that is there in many copies. */
  sides?: number;
}

/** The tip of the stem is at the origin, the head hangs below. */
export function poppetValve({ headDiameter, stemDiameter, length, sides }: PoppetValve): Solid {
  const [head, stem] = [headDiameter / 2, stemDiameter / 2];
  const cone = 1.6;
  return turnedY([
    [0, -length],
    [head - 0.8, -length],
    [head, -length + 0.8],
    [head, -length + cone],
    [head - 3, -length + cone + 3],
    [head * 0.5, -length + 8],
    [stem + 1.5, -length + 15],
    [stem, -length + 24],
    [stem, -7.5],
    [stem - 0.8, -7],
    [stem - 0.8, -5.5],
    [stem, -5],
    [stem, -0.6],
    [stem - 0.6, 0],
    [0, 0],
  ], sides);
}
