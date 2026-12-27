import { add, dot, normalize, scale, type Vector } from '../vector.ts';

/** Millimetres. Each groove is an arc of this radius, around a centre of the shaft away from that of the joint. */
interface Tracks {
  radius: number;
  offset: number;
}

/**
 * Where a ball stands in a constant-velocity joint of the Rzeppa type, from the centre of the joint. It is held by two
 * grooves, one in each half, that only meet in the plane that cuts the angle between the shafts in two.
 * @param shafts where each shaft points, from the input to the output, each of length 1
 * @param groove the side of the output shaft on which its groove is, square to the shaft and of length 1
 */
export function ballCenter(
  { input, output }: { input: Vector; output: Vector },
  groove: Vector,
  { radius, offset }: Tracks,
): Vector {
  const facing = normalize(add(input, output));
  const slope = dot(groove, facing) / dot(output, facing);
  const direction = normalize(add(groove, scale(output, -slope)));
  // The centre of the groove, of the ball and of the joint make a triangle, of which two sides are known
  const lean = offset * dot(direction, output);
  return scale(direction, Math.sqrt(lean ** 2 + radius ** 2 - offset ** 2) - lean);
}
