/**
 * How much the teeth of two wheels lean when their axes cross without meeting, in radians from the axis of each wheel.
 * Where they touch, the two rims go in different directions: the teeth follow the way one slides along the other.
 * @param angle between the two axes
 */
export function crossedHelices(
  { angle, radii: [first, second], teeth: [firstTeeth, secondTeeth] }:
    { angle: number; radii: readonly [number, number]; teeth: readonly [number, number] },
): [number, number] {
  const secondRim = (second * firstTeeth) / secondTeeth;
  const lean = Math.atan2(first - secondRim * Math.cos(angle), secondRim * Math.sin(angle));
  return [lean, angle - lean];
}
