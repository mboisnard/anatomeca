import type { Solid } from '../../src/modelling/solid.ts';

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
    for (const [row, crossings] of crossingsByRow(section, min[1], rows).entries()) {
      for (let i = 0; i + 1 < crossings.length; i += 2) {
        const [into, out] = [crossings[i] ?? NaN, crossings[i + 1] ?? NaN];
        grid.metal.fill(1, cellOf(grid, [columnAt(into), row, layer]), cellOf(grid, [columnAt(out), row, layer]));
      }
    }
  }
  return grid;
}

type Outline = readonly (readonly [x: number, y: number])[];

/** Where the middle line of each row goes into the metal and out of it, in turn. Each edge only meets a few rows. */
function crossingsByRow(section: readonly Outline[], bottom: number, rows: number): number[][] {
  const crossings = Array.from({ length: rows }, (): number[] => []);
  /** The first row whose middle is at this height or above. */
  function rowAt(y: number): number {
    return Math.min(rows, Math.max(0, Math.ceil((y - bottom) / STEP - 0.5)));
  }
  for (const outline of section) {
    for (const [i, [x0, y0]] of outline.entries()) {
      const [x1, y1] = outline[(i + 1) % outline.length] ?? [x0, y0];
      const last = rowAt(Math.max(y0, y1));
      for (let row = rowAt(Math.min(y0, y1)); row < last; row++) {
        const height = bottom + (row + 0.5) * STEP;
        crossings[row]?.push(x0 + ((height - y0) / (y1 - y0)) * (x1 - x0));
      }
    }
  }
  return crossings.map((row) => row.sort((left, right) => left - right));
}

/** Metal on both sides, one cell away: the play of a shaft in its seal, not an opening. */
function isPlay(metal: Uint8Array, steps: readonly number[], cell: number): boolean {
  for (const step of steps) if (metal[cell - step] === 1 && metal[cell + step] === 1) return true;
  return false;
}

function isAtASide([columns, rows, layers]: Corner, cell: number): boolean {
  const [column, row] = [cell % columns, Math.floor(cell / columns) % rows];
  const layer = Math.floor(cell / (columns * rows));
  return column === 0 || row === 0 || layer === 0
    || column === columns - 1 || row === rows - 1 || layer === layers - 1;
}

/** Goes from a cell to its neighbours, until it meets a side of the room or nothing is left. */
function leaks({ metal, counts }: Grid, start: number): boolean {
  const [columns, rows] = counts;
  const seen = metal.slice();
  const steps = [1, columns, columns * rows];
  const ways = steps.flatMap((step) => [-step, step]);
  const waiting = [start];
  seen[start] = 1;
  for (let cell = waiting.pop(); cell !== undefined; cell = waiting.pop()) {
    if (isAtASide(counts, cell)) return true;
    for (const way of ways) {
      const next = cell + way;
      if (seen[next] || isPlay(metal, steps, next)) continue;
      seen[next] = 1;
      waiting.push(next);
    }
  }
  return false;
}
