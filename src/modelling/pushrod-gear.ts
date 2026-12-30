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
  /** The oil goes up through it. A solid rod has none. */
  boreRadius?: number;
  /** Its upper end is a cup, for a rocker whose screw ends in a ball. The length goes to the centre of this ball. */
  cup?: { ballRadius: number };
}

/** Upright, with the centre of its lower round end at the origin. */
export function pushrod({ length, radius, ballRadius, boreRadius, cup }: Pushrod): Solid {
  const upperEnd = cup ? cupAround(cup.ballRadius, radius) : sphere(ballRadius);
  const solid = union(
    sphere(ballRadius),
    cylinderY(radius, 0, cup ? length - cup.ballRadius - PLAY : length),
    upperEnd.translate([0, length, 0]),
  );
  return boreRadius ? solid.subtract(cylinderY(boreRadius, -ballRadius - 1, length + ballRadius + 1)) : solid;
}

/** It holds the lower half of a ball whose centre is at the origin, and widens out of the rod. */
function cupAround(ballRadius: number, rodRadius: number): Solid {
  const [wall, bottom] = [1.4, ballRadius + 1.5];
  const outside = turnedY([
    [0, -bottom - 5],
    [rodRadius, -bottom - 5],
    [ballRadius + wall, -bottom + 2],
    [ballRadius + wall, 0],
    [0, 0],
  ]);
  return outside.subtract(sphere(ballRadius + PLAY));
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
  /** Inside, at the top: wider for a rod that leans. */
  bore?: number;
}

/** Upright, with the face of its foot at y = 0. The rod stands in it. */
export function flatTappet({ foot, radius, height, seat, ballRadius, bore = ballRadius + 1.5 }: FlatTappet): Solid {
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
  return body.subtract(hull(cup, cylinderY(bore, height, height + 1)));
}

interface RockerArms {
  /** Along the shaft, from the arm that the rod pushes to the one that presses the valve. Negative the other way. */
  aside: number;
  shaftRadius: number;
  hub: { radius: number; width: number };
  /** Of the ball between the rod and the rocker. */
  rodBallRadius: number;
}

/** The screw that sets the clearance presses the valve, and the rod ends in a ball. */
interface ScrewOnValve extends RockerArms {
  screwTipRadius: number;
}

/** The screw ends in the ball that sits in the rod, and the arm ends in a round pad that presses the valve. */
interface ScrewOnRod extends RockerArms {
  pad: { radius: number; width: number };
}

type Rocker = ScrewOnValve | ScrewOnRod;

const CUP_WALL = 3.5;

/**
 * A rocker at rest, with the middle of its hub at the origin. It turns on a shaft along the main axis. The plane of the
 * linkage is seen from the end of this axis: its x goes along +z, its y goes up. A turn of the linkage is then the
 * opposite turn around the main axis.
 */
export function rocker(linkage: PushrodLinkage, size: Rocker): Solid {
  const { aside, shaftRadius, hub } = size;
  const { arms, mouth, screw } = 'pad' in size ? withScrewOnRod(linkage, size) : withScrewOnValve(linkage, size);
  const half = hub.width / 2;
  const reach = half + Math.abs(aside);
  return union(cylinderX(hub.radius, -half, half), ...arms)
    .subtract(union(cylinderX(shaftRadius + 0.05, -reach, reach), ...mouth))
    .add(finish('steel', screw));
}

interface Arms {
  arms: Solid[];
  /** What is taken out of them. */
  mouth: Solid[];
  screw: Solid;
}

function withScrewOnValve({ head, pivot, tip, push, give }: PushrodLinkage, size: ScrewOnValve): Arms {
  const { aside, hub, rodBallRadius, screwTipRadius } = size;
  const [rodArm, valveArm] = [-aside / 2, aside / 2];
  const cupRadius = rodBallRadius + CUP_WALL;
  const ball = towards(pivot, head);
  // Wider at its edge: the rocker leans against the rod as it turns
  const mouth = hull(
    sphere(rodBallRadius + PLAY),
    sphere(rodBallRadius + 3).translate([0, -push[1] * (cupRadius + 2), -push[0] * (cupRadius + 2)]),
  ).translate([rodArm, ...ball]);

  // The screw goes through the end of its arm, and comes out on the side away from the valve
  const { boss, screw } = adjustingScrew(screwTipRadius);
  const lean = leanOf([-give[0], -give[1]]);
  function onScrew(solid: Solid): Solid {
    return solid.rotate([lean, 0, 0]).translate([valveArm, ...towards(pivot, tip)]);
  }
  return {
    arms: [
      hull(sphere(cupRadius).translate([rodArm, ...ball]), root(hub, rodArm)),
      hull(onScrew(boss), root(hub, valveArm)),
    ],
    mouth: [mouth],
    screw: onScrew(screw),
  };
}

function withScrewOnRod({ foot, head, pivot, tip }: PushrodLinkage, size: ScrewOnRod): Arms {
  const { aside, hub, rodBallRadius, pad } = size;
  const [rodArm, valveArm] = [-aside / 2, aside / 2];
  // The screw goes on in line with the rod
  const { boss, screw } = adjustingScrew(rodBallRadius);
  const along = [head[0] - foot[0], head[1] - foot[1]] as const;
  const lean = leanOf(along);
  function onScrew(solid: Solid): Solid {
    return solid.rotate([lean, 0, 0]).translate([rodArm, ...towards(pivot, head)]);
  }
  const [y, z] = towards(pivot, tip);
  // Both arms leave the top of the hub: one passes over the cup of the rod, the other only lowers its pad on the valve
  const top = (hub.radius * 0.45) / Math.hypot(...along);
  function shoulder(arm: number): Solid {
    return root({ ...hub, radius: hub.radius * 0.55 + 1.5 }, arm).translate([0, along[1] * top, along[0] * top]);
  }
  return {
    arms: [
      hull(onScrew(boss), shoulder(rodArm)),
      hull(cylinderX(pad.radius, valveArm - pad.width / 2, valveArm + pad.width / 2, { y, z }), shoulder(valveArm)),
    ],
    mouth: [],
    // A thin neck: the edge of the cup never meets the thread
    screw: onScrew(screw.subtract(ringAround(rodBallRadius * 0.7, rodBallRadius))),
  };
}

/** What is turned off a screw between its ball and its thread. */
function ringAround(neck: number, ballRadius: number): Solid {
  const [from, to] = [ballRadius * 0.72, ballRadius + 1.5];
  return cylinderY(ballRadius + 1, from, to).subtract(cylinderY(neck, from - 1, to + 1));
}

/** Upright, with the centre of its round end at the origin, and what holds its thread at the end of an arm. */
function adjustingScrew(tipRadius: number): { boss: Solid; screw: Solid } {
  const thread = tipRadius * 0.95;
  const [from, to] = [tipRadius + 2, tipRadius + 2 + 2.6 * thread];
  return {
    boss: cylinderY(thread + 3, from, to),
    screw: union(
      sphere(tipRadius),
      cylinderY(thread, 0, to + 2.4 * thread),
      hexNut(thread * 1.75).translate([0, to, 0]),
    ),
  };
}

/** The root of an arm, as wide as the arm and never wider than the hub. */
function root({ radius, width }: RockerArms['hub'], arm: number): Solid {
  return cylinderX(radius - 1.5, Math.max(-width / 2, arm - 5), Math.min(width / 2, arm + 5));
}

/** How far a direction of the linkage leans from upright, in degrees around the main axis. */
function leanOf([z, y]: Vector2): number {
  return (Math.atan2(z, y) * 180) / Math.PI;
}

/** From one point of the linkage to another, in the drawing: up, then along +z. */
function towards(from: Vector2, to: Vector2): readonly [y: number, z: number] {
  return [to[1] - from[1], to[0] - from[0]];
}
