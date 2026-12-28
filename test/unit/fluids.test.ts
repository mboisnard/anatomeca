import { Color, Matrix4, Vector3, type InstancedMesh, type Object3D } from 'three';
import { describe, expect, test } from 'vitest';
import type { Machine, Placement } from '../../src/core/machine.ts';
import type { Flow, Step } from '../../src/core/story.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import { ChamberGas } from '../../src/viewer/fluids/chamber-gas.ts';
import { Fluids } from '../../src/viewer/fluids/fluids.ts';
import { LiquidStream } from '../../src/viewer/fluids/liquid-stream.ts';

const TURN = 2 * Math.PI;
const PIPE: Flow = { tone: 'oil', path: [[0, 0, 0], [100, 0, 0]], radius: 5, amountAt: () => 1 };
const color = new Color();
const COLORS = {
  air: color,
  fresh: color,
  squeezed: color,
  burning: color,
  spent: color,
  north: color,
  south: color,
  oil: color,
  coolant: color,
  current: color,
};

/** Where the drops are in the machine, those too small to be seen left out. */
function drops({ mesh }: { mesh: InstancedMesh }): Vector3[] {
  return Array.from({ length: mesh.count }, (_, i) => {
    const matrix = new Matrix4();
    mesh.getMatrixAt(i, matrix);
    return matrix.premultiply(mesh.matrix);
  })
    .filter((matrix) => matrix.getMaxScaleOnAxis() > 0.01)
    .map((matrix) => new Vector3().setFromMatrixPosition(matrix));
}

function streamAt(flow: Flow, driveAngle: number, carrier?: Placement): Vector3[] {
  const stream = new LiquidStream(flow, color);
  stream.show({ driveAngle }, true, carrier);
  return drops(stream);
}

describe('a liquid in its passage', () => {
  test('follows the middle of the passage, one drop behind the other', () => {
    const line = streamAt(PIPE, 0.1).sort((a, b) => a.x - b.x);

    expect(line.length).toBeGreaterThan(3);
    for (const { y, z } of line) expect(Math.hypot(y, z)).toBeLessThan(1e-6);
    const gaps = line.slice(1).map(({ x }, i) => x - (line[i]?.x ?? NaN));
    expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThan(1e-3);
  });

  test('moves forward as the machine turns', () => {
    const [before, after] = [streamAt(PIPE, 0.1), streamAt(PIPE, 0.15)];
    const middle = before.findIndex(({ x }) => x > 40 && x < 70);

    expect(after[middle]?.x).toBeGreaterThan(before[middle]?.x ?? Infinity);
  });

  test('runs as fast in a short passage as in a long one, so that one feeds the other', () => {
    function stepOf(length: number): number {
      const flow: Flow = { ...PIPE, path: [[0, 0, 0], [length, 0, 0]] };
      const [before, after] = [streamAt(flow, 0.1), streamAt(flow, 0.15)];
      const middle = before.findIndex(({ x }) => x > length * 0.4);
      return (after[middle]?.x ?? NaN) - (before[middle]?.x ?? NaN);
    }

    expect(stepOf(100)).toBeCloseTo(stepOf(400), 1);
  });

  test('looks the same after a turn, so that the motion never jumps', () => {
    const [start, turn] = [0, TURN].map((angle) => streamAt(PIPE, angle).map(({ x }) => x).sort((a, b) => a - b));

    expect(turn).toHaveLength(start?.length ?? NaN);
    turn?.forEach((x, i) => {
      expect(x).toBeCloseTo(start?.[i] ?? NaN, 3);
    });
  });

  test('goes with the part that carries it', () => {
    const quarter = { position: [0, 50, 0], rotation: { axis: [0, 0, 1], angle: TURN / 4 } } as const;

    for (const { x, y } of streamAt(PIPE, 0, quarter)) {
      expect(x).toBeCloseTo(0, 3);
      expect(y).toBeGreaterThanOrEqual(50);
    }
  });
});

test('leaves out of a step what belongs to a part that fades', () => {
  const step = { id: 'step', span: [0, 1], parts: ['ring'], citations: [{ source: 'book', page: 'p. 1' }] } as const;
  const chamber = { phaseAt: () => 'full', fillAt: () => ({}) } as const;
  const gas = new ChamberGas({
    kinds: { full: { tone: 'air' } },
    citations: step.citations,
    chambers: [chamber, { ...chamber, within: 'ring' }, { ...chamber, within: 'shaft' }],
  }, COLORS);
  const state = { driveAngle: 0 };

  gas.show(state, true, step);
  expect(gas.meshes.map(({ visible }) => visible)).toEqual([true, true, false]);
  gas.show(state, true);
  expect(gas.meshes.map(({ visible }) => visible)).toEqual([true, true, true]);
});

describe.each(await Promise.all(catalogue.map(async ({ card, load }) => [card.id, await load()] as const)))('%s', (_, machine: Machine) => {
  // Without the sparks: they are painted on a canvas, which only a browser has
  function shown(step: Step): number {
    const fluids = new Fluids({ ...machine, flashes: [] }, COLORS);
    fluids.show({ state: { driveAngle: 1 }, step }, { pose: machine.pose({ driveAngle: 1 }), visible: true });
    return fluids.objects.filter((object: Object3D) => object.visible).length;
  }

  test('shows the flows of a step that has some, and nothing else', () => {
    for (const step of machine.story.filter(({ flows }) => flows)) {
      const running = step.flows?.filter(({ amountAt }) => amountAt({ driveAngle: 1 }) > 0) ?? [];
      expect(running).not.toEqual([]);
      expect(shown(step)).toBe(running.length);
    }
  });

  test('carries its flows with parts that exist, one copy at a time', () => {
    const carriers = machine.story.flatMap(({ flows = [] }) => flows.flatMap(({ carrier }) => carrier ?? []));
    const pose = machine.pose({ driveAngle: 0 });

    for (const carrier of carriers) expect(Array.isArray(pose[carrier])).toBe(false);
    expect(Object.keys(machine.parts)).toEqual(expect.arrayContaining(carriers));
  });
});
