import type { Solid } from '../../../src/modelling/solid.ts';

/** Thinner than the thinnest sheet of the engine, so that the air cannot step over a wall. */
const STEP = 1.1;

type Corner = readonly [x: number, y: number, z: number];
interface Room {
  min: Corner;
  max: Corner;
}
/** Small cubes that fill the room, each of them metal or not. */
interface Grid {
  metal: Uint8Array;
  counts: Corner;
}

/** Whether the air around some walls finds a way to a point. It passes any opening wider than two steps. */
export function airReaches(walls: Solid, room: Room, point: Corner): boolean {
  const grid = fill(walls, room);
  const [column, row, layer] = point.map((at, axis) => Math.floor((at - (room.min[axis] ?? 0)) / STEP));
  const start = cellOf(grid, [column ?? 0, row ?? 0, layer ?? 0]);
  if (grid.metal[start]) throw new RangeError('This point is in the metal');
  return leaks(grid, start);
}

function cellOf({ counts: [columns, rows] }: Grid, [column, row, layer]: Corner): number {
  return (layer * rows + row) * columns + column;
}

function fill(walls: Solid, { min, max }: Room): Grid {
  const [columns = 0, rows = 0, layers = 0] = max.map((end, axis) => Math.ceil((end - (min[axis] ?? 0)) / STEP));
  const grid: Grid = { metal: new Uint8Array(columns * rows * layers), counts: [columns, rows, layers] };
  /** The first cell whose middle is past this point. */
  function columnAt(x: number): number {
    return Math.min(columns, Math.max(0, Math.ceil((x - min[0]) / STEP - 0.5)));
  }
  for (let layer = 0; layer < layers; layer++) {
    const section = walls.slice(min[2] + (layer + 0.5) * STEP).toPolygons();
    for (let row = 0; row < rows; row++) {
      for (const [into, out] of solidParts(section, min[1] + (row + 0.5) * STEP)) {
        grid.metal.fill(1, cellOf(grid, [columnAt(into), row, layer]), cellOf(grid, [columnAt(out), row, layer]));
      }
    }
  }
  return grid;
}

/** Where a line across a section goes into the metal, and out of it. */
function solidParts(section: readonly (readonly (readonly [number, number])[])[], height: number): [number, number][] {
  const crossings = section.flatMap((outline) => outline.flatMap(([x0, y0], i) => {
    const [x1, y1] = outline[(i + 1) % outline.length] ?? [x0, y0];
    return (y0 <= height) === (y1 <= height) ? [] : [x0 + ((height - y0) / (y1 - y0)) * (x1 - x0)];
  })).sort((a, b) => a - b);
  return crossings.flatMap((into, i): [number, number][] => (i % 2 === 0 ? [[into, crossings[i + 1] ?? into]] : []));
}

/** Metal on both sides, one cell away: the play of a shaft in its seal, not an opening. */
function isPlay(metal: Uint8Array, steps: readonly number[], cell: number): boolean {
  return steps.some((step) => metal[cell - step] === 1 && metal[cell + step] === 1);
}

/** Goes from a cell to its neighbours, until it meets a side of the room or nothing is left. */
function leaks({ metal, counts: [columns, rows, layers] }: Grid, start: number): boolean {
  const seen = metal.slice();
  const steps = [1, columns, columns * rows];
  const waiting = [start];
  seen[start] = 1;
  while (waiting.length > 0) {
    const cell = waiting.pop() ?? start;
    const [column, row] = [cell % columns, Math.floor(cell / columns) % rows];
    const layer = Math.floor(cell / (columns * rows));
    if ([column, row, layer].includes(0)) return true;
    if (column === columns - 1 || row === rows - 1 || layer === layers - 1) return true;
    const next = steps.flatMap((step) => [cell - step, cell + step])
      .filter((other) => !seen[other] && !isPlay(metal, steps, other));
    for (const other of next) seen[other] = 1;
    waiting.push(...next);
  }
  return false;
}
