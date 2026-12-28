import { cylinderY, turnedY, union, type Solid } from './solid.ts';
import { coilY, type Coil } from './tube.ts';

/** In millimetres. */
interface Bucket {
  /** Outside, and inside its skirt. */
  radius: number;
  bore: number;
  /** From the tip of the stem to the lobe, without clearance. */
  height: number;
  /** From the tip of the stem down to the end of the skirt. */
  skirt: number;
  shimRadius: number;
  /** Left between the shim and the round part of the lobe. */
  clearance: number;
  stemRadius: number;
  /** Of the cup that holds the spring on the stem. */
  cupRadius: number;
}

/** The bucket between a lobe and a valve, with its shim on top. The tip of the stem touches it at the origin. */
export function bucketTappet(
  { radius, bore, height, skirt, shimRadius, clearance, stemRadius, cupRadius }: Bucket,
): Solid {
  const bucket = turnedY([
    [0, 0],
    [bore, 0],
    [bore, -skirt],
    [radius, -skirt],
    [radius, height - 1.8],
    [radius - 1, height - 0.8],
    [0, height - 0.8],
  ]);
  const cup = turnedY([[stemRadius, -9], [cupRadius, -9], [cupRadius, -5.5], [8, -2], [stemRadius, -2]]);
  return union(bucket, cup, cylinderY(shimRadius, height - 2, height - clearance));
}

/** Two springs, one inside the other, resting on y = 0: they do not shake at the same speed. */
export function nestedSprings(outer: Coil, inner: Coil): Solid {
  return union(coilY(outer), coilY(inner));
}
