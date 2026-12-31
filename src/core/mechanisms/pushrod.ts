import type { Vector2 } from './belt.ts';

/**
 * A follower pushes a rod, the rod tips a rocker, and the other end of the rocker pushes a stem. Everything stays in
 * one plane, where angles go from x to y. Each point is that of the linkage at rest, in millimetres.
 */
export interface PushrodLinkage {
  /** The centre of the ball at each end of the rod: the first in the follower, the second in the rocker. */
  foot: Vector2;
  head: Vector2;
  pivot: Vector2;
  /** The centre of the round end of the rocker, which slides on the flat end of the stem. */
  tip: Vector2;
  /** Where the follower pushes, and where the stem gives way. Each has a length of 1. */
  push: Vector2;
  give: Vector2;
  /** Left between the rocker and the stem at rest. */
  clearance: number;
}

interface PushrodPose {
  foot: Vector2;
  /** How far the rod and the rocker have turned since they were at rest, in radians. */
  rodTurn: number;
  rockerTurn: number;
  /** How far the stem has moved, in millimetres. */
  lift: number;
}

export function pushrodPose(linkage: PushrodLinkage, travel: number): PushrodPose {
  const { foot: rest, head, pivot, tip, push, give, clearance } = linkage;
  const foot = along(rest, push, travel);
  const rod = { center: foot, radius: distance(rest, head) };
  const reached = crossing(rod, { center: pivot, radius: distance(pivot, head) }, head);
  const rockerTurn = angleBetween(minus(head, pivot), minus(reached, pivot));
  const moved = minus(turned(minus(tip, pivot), rockerTurn), minus(tip, pivot));
  return {
    foot,
    rodTurn: angleBetween(minus(head, rest), minus(reached, foot)),
    rockerTurn,
    lift: Math.max(0, moved[0] * give[0] + moved[1] * give[1] - clearance),
  };
}

/** A point further in a direction, whose length is 1. */
export function along(point: Vector2, direction: Vector2, distance: number): Vector2 {
  return plus(point, times(direction, distance));
}

interface Circle {
  center: Vector2;
  radius: number;
}

/** Where two circles cross, on the side of a given point. */
function crossing(a: Circle, b: Circle, near: Vector2): Vector2 {
  const apart = distance(a.center, b.center);
  const reach = (a.radius ** 2 - b.radius ** 2 + apart ** 2) / (2 * apart);
  const across = Math.sqrt(a.radius ** 2 - reach ** 2);
  const axis = times(minus(b.center, a.center), 1 / apart);
  const side = Math.sign(crossed(axis, minus(near, a.center)));
  return along(along(a.center, axis, reach), [-axis[1], axis[0]], side * across);
}

function angleBetween(from: Vector2, to: Vector2): number {
  return Math.atan2(crossed(from, to), from[0] * to[0] + from[1] * to[1]);
}

function crossed(a: Vector2, b: Vector2): number {
  return a[0] * b[1] - a[1] * b[0];
}

function turned([x, y]: Vector2, angle: number): Vector2 {
  return [x * Math.cos(angle) - y * Math.sin(angle), x * Math.sin(angle) + y * Math.cos(angle)];
}

function plus(a: Vector2, b: Vector2): Vector2 {
  return [a[0] + b[0], a[1] + b[1]];
}

function minus(a: Vector2, b: Vector2): Vector2 {
  return [a[0] - b[0], a[1] - b[1]];
}

function times([x, y]: Vector2, factor: number): Vector2 {
  return [x * factor, y * factor];
}

function distance(a: Vector2, b: Vector2): number {
  return Math.hypot(...minus(a, b));
}
