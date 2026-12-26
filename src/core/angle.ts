export function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180;
}

export function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI;
}

/** The same angle, between minus half a cycle and half a cycle. */
export function wrapAngle(angle: number, cycle: number): number {
  return angle - cycle * Math.round(angle / cycle);
}
