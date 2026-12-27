import type { Placement } from '../machine.ts';

export type Vector2 = readonly [x: number, y: number];

export interface Pulley {
  center: Vector2;
  radius: number;
  /** A tensioner presses on the back of the belt, from outside the loop. */
  outside?: boolean;
}

interface BeltPoint {
  position: Vector2;
  /** Direction of travel, counterclockwise from +x. */
  direction: number;
}

export interface BeltPath {
  length: number;
  at: (distance: number) => BeltPoint;
  /** Distance along the belt at which it reaches each pulley, in the order they were given. */
  contacts: readonly number[];
}

interface Piece {
  length: number;
  at: (distance: number) => BeltPoint;
}

const TURN = 2 * Math.PI;

/** A tight belt that travels clockwise around the pulleys, given in the order it meets them. */
export function beltPath(pulleys: readonly Pulley[]): BeltPath {
  const directions = pulleys.map((pulley, i) => directionBetween(pulley, neighbour(pulleys, i + 1)));
  const pieces = pulleys.flatMap((pulley, i) => {
    const [arriving, leaving] = [neighbour(directions, i - 1), neighbour(directions, i)];
    const arc = arcOn(pulley, arriving, leaving);
    const start = pointOn(pulley, leaving);
    const end = pointOn(neighbour(pulleys, i + 1), leaving);
    return [arc, straight(start, end, leaving)];
  });
  const starts = pieces.map((_, i) => pieces.slice(0, i).reduce((sum, { length }) => sum + length, 0));
  const length = pieces.reduce((sum, piece) => sum + piece.length, 0);

  function at(distance: number): BeltPoint {
    const along = ((distance % length) + length) % length;
    const index = starts.findLastIndex((start) => start <= along);
    return neighbour(pieces, index).at(along - neighbour(starts, index));
  }

  return { length, at, contacts: starts.filter((_, i) => i % 2 === 0) };
}

interface Tightening {
  /** The pulleys once one of them is moved by an offset. */
  pulleysAt: (offset: number) => readonly Pulley[];
  length: number;
  /** An offset where the belt is still loose, and one where it would have to stretch. */
  slack: number;
  tight: number;
}

/** Under what the eye or a mechanic can tell, in the unit of the pulleys. */
const TAUT = 1e-9;

/** Like the mechanic, moves a pulley until a belt of a given length is exactly taut. */
export function tightenBelt({ pulleysAt, length, slack, tight }: Tightening): { offset: number; belt: BeltPath } {
  let [loose, taut] = [slack, tight];
  while (Math.abs(taut - loose) > TAUT) {
    const middle = (loose + taut) / 2;
    if (beltPath(pulleysAt(middle)).length < length) loose = middle;
    else taut = middle;
  }
  return { offset: taut, belt: beltPath(pulleysAt(taut)) };
}

/** Where a belt runs on a wheel that it meshes with. */
export function pitchRadius(teeth: number, pitch: number): number {
  return (teeth * pitch) / (2 * Math.PI);
}

/** Angles, from +y towards +x, of the first tooth of a belt on each of its pulleys while the belt has not moved. */
export function firstTeeth({ at, contacts }: BeltPath, pulleys: readonly Pulley[], pitch: number): number[] {
  return pulleys.map(({ center: [centerX, centerY] }, i) => {
    const [x, y] = at(Math.ceil((contacts[i] ?? 0) / pitch) * pitch).position;
    return Math.atan2(x - centerX, y - centerY);
  });
}

interface PlacedBelt {
  /** Seen from the end of the main axis: z to the right, y up. */
  path: BeltPath;
  /** Where the belt is along the main axis. */
  plane: number;
  links: number;
}

/** Where the pieces of a belt are once it has moved. One is drawn going down, its inner side towards the back. */
export function beltLinks({ path, plane, links }: PlacedBelt, travel: number): Placement[] {
  return Array.from({ length: links }, (_, link) => {
    const { position: [z, y], direction } = path.at((link * path.length) / links + travel);
    return { position: [plane, y, z], rotation: { axis: [1, 0, 0], angle: -direction - Math.PI / 2 } };
  });
}

function neighbour<T>(list: readonly T[], index: number): T {
  const found = list.at(index % list.length);
  if (found === undefined) throw new RangeError('A belt needs pulleys');
  return found;
}

/** Positive when the pulley is on the right of the belt, inside the loop. */
function side({ radius, outside }: Pulley): number {
  return outside ? -radius : radius;
}

function directionBetween(from: Pulley, to: Pulley): number {
  const [dx, dy] = [to.center[0] - from.center[0], to.center[1] - from.center[1]];
  return Math.atan2(dy, dx) + Math.asin((side(to) - side(from)) / Math.hypot(dx, dy));
}

function pointOn(pulley: Pulley, direction: number): Vector2 {
  return [
    pulley.center[0] - side(pulley) * Math.sin(direction),
    pulley.center[1] + side(pulley) * Math.cos(direction),
  ];
}

function arcOn(pulley: Pulley, arriving: number, leaving: number): Piece {
  const turn = pulley.outside ? 1 : -1;
  const wrap = (((leaving - arriving) * turn) % TURN + TURN) % TURN;

  return {
    length: wrap * pulley.radius,
    at: (distance) => {
      const direction = arriving + (turn * distance) / pulley.radius;
      return { position: pointOn(pulley, direction), direction };
    },
  };
}

function straight(start: Vector2, end: Vector2, direction: number): Piece {
  return {
    length: Math.hypot(end[0] - start[0], end[1] - start[1]),
    at: (distance) => ({
      position: [start[0] + distance * Math.cos(direction), start[1] + distance * Math.sin(direction)],
      direction,
    }),
  };
}
