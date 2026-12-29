import type { Vector2 } from '../core/mechanisms/belt.ts';
import type { PushrodLinkage } from '../core/mechanisms/pushrod.ts';
import { hexNut } from './fasteners.ts';
import { finish } from './finish.ts';
import { cylinderX, cylinderY, hull, sphere, turnedY, union, type Solid } from './solid.ts';

/** What stands between a camshaft in the crankcase and the valves of the head. Everything is in millimetres. */

/** Left between a round end and its cup. */
const PLAY = 0.1;

interface Pushrod {
  /** Between the centres of its two round ends. */
  length: number;
  radius: number;
  /** Of its round ends. */
  ballRadius: number;
  /** The oil goes up through it. */
  boreRadius: number;
}

/** Upright, with the centre of its lower round end at the origin. */
export function pushrod({ length, radius, ballRadius, boreRadius }: Pushrod): Solid {
  return union(
    sphere(ballRadius),
    cylinderY(radius, 0, length),
    sphere(ballRadius).translate([0, length, 0]),
  ).subtract(cylinderY(boreRadius, -ballRadius - 1, length + ballRadius + 1));
}

interface FlatTappet {
  /** Of the flat face that the lobe rubs against, and how thick it is. */
  foot: { radius: number; height: number };
  /** Of what slides in the crankcase, foot included. */
  radius: number;
  height: number;
  /** From the face of the foot up to the centre of the round end of the rod, and the radius of this end. */
  seat: number;
  ballRadius: number;
}

/** Upright, with the face of its foot at y = 0. The rod stands in it. */
export function flatTappet({ foot, radius, height, seat, ballRadius }: FlatTappet): Solid {
  const body = turnedY([
    [0, 0],
    [foot.radius - 0.5, 0],
    [foot.radius, 0.5],
    [foot.radius, foot.height],
    [radius, foot.height + 1],
    [radius, height],
    [0, height],
  ]);
  const cup = sphere(ballRadius + PLAY).translate([0, seat, 0]);
  return body.subtract(hull(cup, cylinderY(ballRadius + 1.5, height, height + 1)));
}

interface Rocker {
  /** Along the shaft, from the arm that the rod pushes to the one that presses the valve. */
  aside: number;
  shaftRadius: number;
  hub: { radius: number; width: number };
  /** Of the round end of the rod, and of that of the adjusting screw. */
  rodBallRadius: number;
  screwTipRadius: number;
}

const CUP_WALL = 3.5;

/**
 * A rocker at rest, with the middle of its hub at the origin. It turns on a shaft along the main axis. The plane of the
 * linkage is seen from the end of this axis: its x goes along +z, its y goes up. A turn of the linkage is then the
 * opposite turn around the main axis.
 */
export function rocker(
  { head, pivot, tip, push, give }: PushrodLinkage,
  { aside, shaftRadius, hub, rodBallRadius, screwTipRadius }: Rocker,
): Solid {
  const [rodArm, valveArm] = [-aside / 2, aside / 2];
  const cupRadius = rodBallRadius + CUP_WALL;
  const ball = towards(pivot, head);
  // Wider at its edge: the rocker leans against the rod as it turns
  const mouth = hull(
    sphere(rodBallRadius + PLAY),
    sphere(rodBallRadius + 3).translate([0, -push[1] * (cupRadius + 2), -push[0] * (cupRadius + 2)]),
  ).translate([rodArm, ...ball]);

  // The screw goes through the end of its arm, and comes out on the side away from the valve
  const thread = screwTipRadius * 0.95;
  const boss = { from: screwTipRadius + 2, to: screwTipRadius + 2 + 2.6 * thread };
  const lean = (Math.atan2(-give[0], -give[1]) * 180) / Math.PI;
  function onScrew(solid: Solid): Solid {
    return solid.rotate([lean, 0, 0]).translate([valveArm, ...towards(pivot, tip)]);
  }
  const screw = union(
    sphere(screwTipRadius),
    cylinderY(thread, 0, boss.to + 2.4 * thread),
    hexNut(thread * 1.75).translate([0, boss.to, 0]),
  );

  const half = hub.width / 2;
  /** The root of an arm, as wide as the arm and never wider than the hub. */
  function root(arm: number): Solid {
    return cylinderX(hub.radius - 1.5, Math.max(-half, arm - 5), Math.min(half, arm + 5));
  }
  return union(
    cylinderX(hub.radius, -half, half),
    hull(sphere(cupRadius).translate([rodArm, ...ball]), root(rodArm)),
    hull(onScrew(cylinderY(thread + 3, boss.from, boss.to)), root(valveArm)),
  )
    .subtract(union(cylinderX(shaftRadius + 0.05, -half - aside, half + aside), mouth))
    .add(finish('steel', onScrew(screw)));
}

/** From one point of the linkage to another, in the drawing: up, then along +z. */
function towards(from: Vector2, to: Vector2): readonly [y: number, z: number] {
  return [to[1] - from[1], to[0] - from[0]];
}
