import { Spherical, Vector3 } from 'three';

const DURATION = 900;

/** What the camera looks at, from which side, and how much of it fills the picture. */
export interface Framing {
  center: Vector3;
  /** From the centre to the camera, of length 1. */
  direction: Vector3;
  radius: number;
}

/** Between two framings, turning around the machine rather than through it. */
export function between(start: Framing, end: Framing, progress: number): Framing {
  const eased = progress * progress * (3 - 2 * progress);
  const from = new Spherical().setFromVector3(start.direction);
  const to = new Spherical().setFromVector3(end.direction);
  const turn = shortestTurn(to.theta - from.theta);
  return {
    center: start.center.clone().lerp(end.center, eased),
    direction: new Vector3().setFromSphericalCoords(
      1,
      from.phi + (to.phi - from.phi) * eased,
      from.theta + turn * eased,
    ),
    radius: start.radius * (end.radius / start.radius) ** eased,
  };
}

/** Calls back at each image until the end. Returns what stops it. */
export function glide(start: Framing, end: Framing, show: (framing: Framing) => void): () => void {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    show(end);
    return () => undefined;
  }
  const begun = performance.now();
  let frame = requestAnimationFrame(function next(now) {
    const progress = Math.min(1, Math.max(0, now - begun) / DURATION);
    show(between(start, end, progress));
    if (progress < 1) frame = requestAnimationFrame(next);
  });
  return () => {
    cancelAnimationFrame(frame);
  };
}

function shortestTurn(angle: number): number {
  return angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));
}
