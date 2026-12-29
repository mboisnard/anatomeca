import type { Placement } from '../machine.ts';
import { beltLinks, firstTeeth, tightenBelt, type BeltPath, type Pulley, type Vector2 } from './belt.ts';

/** A rail bends the chain that slides on it, along a wide arc. */
export interface Rail {
  center: Vector2;
  radius: number;
  /** From its centre to the chain, in radians from +y towards +x. */
  towards: number;
}

export interface ChainDrive {
  path: BeltPath;
  links: number;
  /** It stands still, on the side that pulls. A short chain does without. */
  guide?: Rail;
  /** It is pushed against the loose side. */
  tensioner: Rail;
  /** Where a pin is around each sprocket while the chain has not moved, in radians from +y towards +x. */
  pins: readonly number[];
}

interface Loop {
  /** In the order in which a chain that runs clockwise meets them. */
  sprockets: readonly Pulley[];
  /** After which of them the tensioner stands, and after which the guide when there is one. */
  loose: number;
  tight?: number;
  pitch: number;
  links: number;
  /** How far the tensioner can push. */
  travel: number;
}

const RADIUS = { guide: 260, tensioner: 110 };
/** How far a guide pushes a chain from its straight way. */
const GUIDED = 5;
/** Under what the eye can tell, in the unit of the sprockets. */
const TAUT = 1e-6;

/** In the middle of the way from one sprocket to the next, a rail that pushes the chain inwards by this much. */
function railBetween(from: Pulley, to: Pulley, radius: number, pushed: number): Rail {
  const [dx, dy] = [to.center[0] - from.center[0], to.center[1] - from.center[1]];
  const direction = Math.atan2(dy, dx) + Math.asin((to.radius - from.radius) / Math.hypot(dx, dy));
  const outwards: Vector2 = [-Math.sin(direction), Math.cos(direction)];
  function centerOn(axis: 0 | 1): number {
    const middle = (from.center[axis] + to.center[axis] + (from.radius + to.radius) * outwards[axis]) / 2;
    return middle + (radius - pushed) * outwards[axis];
  }
  return { center: [centerOn(0), centerOn(1)], radius, towards: Math.atan2(-outwards[0], -outwards[1]) };
}

function onRail({ center, radius }: Rail): Pulley {
  return { center, radius, outside: true };
}

/** Pushes the tensioner until this number of links goes exactly around the sprockets. */
export function chainAround({ sprockets, loose, tight, pitch, links, travel }: Loop): ChainDrive {
  function rail(after: number, radius: number, pushed: number): Rail {
    const [from, to] = [sprockets[after], sprockets[(after + 1) % sprockets.length]];
    if (!from || !to) throw new RangeError('A chain goes from one sprocket to the next');
    return railBetween(from, to, radius, pushed);
  }
  const guide = tight === undefined ? undefined : rail(tight, RADIUS.guide, GUIDED);
  function pulleysAt(pushed: number): Pulley[] {
    const tensioner = rail(loose, RADIUS.tensioner, pushed);
    return sprockets.flatMap((sprocket, i) => [
      sprocket,
      ...i === loose ? [onRail(tensioner)] : [],
      ...guide && i === tight ? [onRail(guide)] : [],
    ]);
  }
  const { belt, offset } = tightenBelt({ pulleysAt, length: links * pitch, slack: 1, tight: travel });
  // Not a number once the tensioner is pushed into a sprocket
  const taut = Math.abs(belt.length - links * pitch) < TAUT;
  if (!taut) throw new RangeError(`${links} links do not go around`);
  const pulleys = pulleysAt(offset);
  // The links are placed by their middle: the pins are half a link further
  const pins = firstTeeth(belt, pulleys, pitch).flatMap((angle, i) => {
    const pulley = pulleys[i];
    return pulley && !pulley.outside ? [angle + pitch / 2 / pulley.radius] : [];
  });
  return { path: belt, links, ...guide && { guide }, tensioner: rail(loose, RADIUS.tensioner, offset), pins };
}

/** One link in two is wider: it holds its neighbours between its plates. */
export const WIDE = 1.5;

export function chainLinks({ path, links }: ChainDrive, plane: number, travel: number): Placement[] {
  return beltLinks({ path, plane, links }, travel).map(
    (link, i) => (i % 2 === 0 ? link : { ...link, scale: [WIDE, 1, 1] }),
  );
}
