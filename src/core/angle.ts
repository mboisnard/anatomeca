export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/** What a step moves through, in the degrees that the documents use. */
export function degrees(from: number, to: number): readonly [from: number, to: number] {
  return [toRadians(from), toRadians(to)];
}

/** The same angle, between minus half a cycle and half a cycle. */
export function wrapAngle(angle: number, cycle: number): number {
  return angle - cycle * Math.round(angle / cycle);
}
