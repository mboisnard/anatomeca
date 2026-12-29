import { describe, expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import { settle } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import type { Flow } from '../../../src/core/story.ts';
import type { Vector } from '../../../src/core/vector.ts';
import {
  chargePipe,
  coldPipe,
  CONNECTING_PIPE,
  INLET_PORT,
  PIPE,
  PLENUM,
  SUCTION,
  THROTTLE,
} from '../../../src/machines/audi-a8-cxya/air.ts';
import { facts } from '../../../src/machines/audi-a8-cxya/facts.ts';
import { cooled, drawnIn, exhaust, intoCylinders, squeezed } from '../../../src/machines/audi-a8-cxya/gases.ts';
import { bankLean, bankMiddle, inBank, type Bank } from '../../../src/machines/audi-a8-cxya/layout.ts';
import type { PartId } from '../../../src/machines/audi-a8-cxya/parts.ts';
import { pose } from '../../../src/machines/audi-a8-cxya/pose.ts';
import { shapes } from '../../../src/machines/audi-a8-cxya/shapes/index.ts';
import { selector } from '../../../src/machines/audi-a8-cxya/shut-off.ts';
import { exhaustRunner, EXHAUST_PORT } from '../../../src/machines/audi-a8-cxya/turbochargers.ts';
import { boxBetween, sphere, union, type Solid } from '../../../src/modelling/solid.ts';
import { tube } from '../../../src/modelling/tube.ts';
import { InPlace } from '../in-place.ts';
import { Passages } from '../passages.ts';

const inPlace = new InPlace(shapes, pose);
const passages = new Passages({ shapes, pose });

function running(setting: string, degrees: number): MachineState {
  const driveAngle = toRadians(degrees);
  return { driveAngle, selection: settle(selector, driveAngle, setting) };
}
const START = running('eight', 0);

describe.each(['eight', 'four'])('on %s cylinders', (setting) => {
  /** Two whole turns: what shares a wheel or a valve meets again after that. */
  test.each<[PartId, PartId]>([
    ['piston', 'inlet-valve'],
    ['piston', 'exhaust-valve'],
    ['roller-rocker', 'fixed-cams'],
    ['roller-rocker', 'sliding-cams'],
    ['actuator-pin', 'sliding-cams'],
    ['connecting-rod', 'crankshaft'],
    ['pump-tappet', 'exhaust-camshaft'],
    ['timing-chain', 'intermediate-gear'],
    ['timing-chain', 'camshaft-adjuster'],
    ['oil-pump-chain', 'oil-pump-sprocket'],
  ])('the %s and the %s never run into each other', (one, other) => {
    const clashes = Array.from({ length: 24 }, (_, i) => running(setting, i * 30 + 5))
      .map((state) => passages.placed(one, state).intersect(passages.placed(other, state)).volume());

    expect(Math.max(...clashes)).toBeLessThan(5);
  });
});

/** The course weighs the block with the covers of the crankshaft and their bolts, p. 8. */
test('the block and its bearing caps weigh what the course says, within a seventh', () => {
  const [ALUMINIUM, CAST_IRON] = [2.75, 7.2];
  const mass = (shapes.block().volume() * ALUMINIUM + passages.placed('main-bearing-caps', START).volume() * CAST_IRON) / 1e6;

  expect(mass / facts.blockMass.value).toBeGreaterThan(6 / 7);
  expect(mass / facts.blockMass.value).toBeLessThan(8 / 7);
});

/** The parts that a thin thread meets on its way along a stream. A cooler has flat pipes, narrower than a thread. */
const CASTINGS: readonly PartId[] = [
  'block',
  'right-cylinder-head',
  'left-cylinder-head',
  'right-exhaust-manifold',
  'left-exhaust-manifold',
  'right-turbine-housing',
  'left-turbine-housing',
  'bearing-housing',
  'right-compressor-housing',
  'left-compressor-housing',
  'air-pipe',
  'right-charge-pipe',
  'left-charge-pipe',
  'connecting-pipe',
  'right-cold-pipe',
  'left-cold-pipe',
  'right-intake-manifold',
  'left-intake-manifold',
  'ignition-coil',
  'spark-plug',
  'injector',
];

function crossed(flows: readonly Flow<PartId>[]): object[] {
  return flows.flatMap(({ path }, stream) => {
    const thread = tube(path, { radius: 3, steps: 160, sides: 8 });
    return CASTINGS.map((part) => ({ stream, part, volume: thread.intersect(passages.placed(part, START)).volume() }))
      .filter(({ volume }) => volume > 12);
  });
}

test.each([
  ['drawn in', drawnIn],
  ['squeezed', squeezed],
  ['cooled', cooled],
  ['that enters the cylinders', intoCylinders],
  ['that leaves them', exhaust],
] as const)('no casting stands in the way of the gas %s', (_, flows) => {
  expect(crossed(flows)).toEqual([]);
});

/** The volumes of air caught inside a part once its openings are plugged. A leak leaves none. */
function insideOf(part: PartId, plugs: readonly Solid[]): number[] {
  const [, ...inside] = boxBetween([-700, -400, -700], [700, 800, 700])
    .subtract(union(passages.placed(part, START), ...plugs))
    .decompose()
    .map((air) => air.volume())
    .sort((a, b) => b - a);
  return inside.filter((volume) => volume > 100);
}

function plugAt(point: Vector | undefined, radius: number): Solid {
  return sphere(radius + 1.5).translate(point ?? [NaN, NaN, NaN]);
}

/** Its face on the head, drawn on an upright bank with the outside at +z. */
function onHead(bank: Bank, up: number, [from, to]: readonly [number, number]): Solid {
  const side = Math.sign(bankLean(bank));
  return boxBetween(
    [-300, up - 80, Math.min(side * from, side * to)],
    [300, up + 80, Math.max(side * from, side * to)],
  ).rotate([toDegrees(bankLean(bank)), 0, 0]);
}

describe.each(['right', 'left'] as const)('plugged on the %s bank', (bank) => {
  test('the exhaust manifold holds two volumes, one for each pair of cylinders', () => {
    const feet = [0, 3].map((rank) => plugAt(exhaustRunner(bank, rank).at(-1), 12.5));
    const inside = insideOf(`${bank}-exhaust-manifold`, [
      onHead(bank, EXHAUST_PORT.up, [EXHAUST_PORT.out - 1.5, EXHAUST_PORT.out + 20]),
      ...feet,
    ]);

    expect(inside).toHaveLength(2);
    // Two pipes in each, that meet at the end. The shortest way from a port to the turbocharger is 82 mm
    expect(Math.min(...inside)).toBeGreaterThan(2 * Math.PI * 12 ** 2 * 75);
  });

  test('the intake manifold holds one volume, that feeds four cylinders', () => {
    const throttle = plugAt(inBank(bank, [THROTTLE.to + bankMiddle(bank), PLENUM.up, PLENUM.out]), THROTTLE.radius);
    const head = onHead(bank, INLET_PORT.up, [INLET_PORT.out - 20, INLET_PORT.out + 0.3]);

    const inside = insideOf(`${bank}-intake-manifold`, [head, throttle]);

    expect(inside).toHaveLength(1);
    expect(Math.min(...inside)).toBeGreaterThan(Math.PI * PLENUM.radius ** 2 * 250);
  });

  test.each([
    ['charge', chargePipe(bank), PIPE.charge],
    ['cold', coldPipe(bank), THROTTLE.radius],
  ] as const)('the %s pipe does not leak', (name, path, radius) => {
    const [x, y, z] = CONNECTING_PIPE[bank === 'left' ? 'to' : 'from'];
    const stub = plugAt([x, y, z / 3.5], CONNECTING_PIPE.radius);
    const inside = insideOf(`${bank}-${name}-pipe`, [plugAt(path[0], PIPE.cold), plugAt(path.at(-1), radius), stub]);

    expect(inside).toHaveLength(1);
    expect(Math.min(...inside)).toBeGreaterThan(Math.PI * PIPE.charge ** 2 * 150);
  });
});

test('the air pipe does not leak: plugged, it holds one volume that leads to both turbochargers', () => {
  const plugs = [SUCTION.trunk[0], SUCTION.right.at(-1), SUCTION.left.at(-1)];
  const inside = insideOf('air-pipe', plugs.map((point) => plugAt(point, PIPE.trunk)));

  expect(inside).toHaveLength(1);
  expect(Math.min(...inside)).toBeGreaterThan(Math.PI * PIPE.suction ** 2 * 350);
});

const DOWN: Vector = [0, -1, 0];
const BACK: Vector = [1, 0, 0];
const FORWARDS: Vector = [-1, 0, 0];
const LEFT: Vector = [0, 0, 1];
/** Down along the left bank, then square to it towards its outer side. The right bank is the mirror image. */
const ALONG: Vector = [0, -Math.SQRT1_2, -Math.SQRT1_2];
const OUTWARDS: Vector = [0, -Math.SQRT1_2, Math.SQRT1_2];
const LEAN = toRadians(23);

/** The area is what the two faces have in common: a flange that hangs over an edge would lose a part of it. */
test.each<[PartId, PartId, Vector, number]>([
  ['block', 'upper-sump', DOWN, 7000],
  ['upper-sump', 'lower-sump', DOWN, 6700],
  ['front-cover', 'block', BACK, 1900],
  ['front-cover', 'upper-sump', DOWN, 1400],
  ['timing-cover', 'block', FORWARDS, 5000],
  ['timing-cover', 'upper-sump', FORWARDS, 2600],
  ['left-cylinder-head', 'left-head-gasket', ALONG, 36_000],
  ['left-head-gasket', 'block', ALONG, 34_000],
  ['left-camshaft-housing', 'left-cylinder-head', ALONG, 8200],
  ['left-chain-cover', 'left-cylinder-head', FORWARDS, 1800],
  ['left-chain-cover', 'left-camshaft-housing', FORWARDS, 1900],
  ['left-exhaust-manifold', 'left-cylinder-head', OUTWARDS, 5600],
  ['left-turbine-housing', 'left-exhaust-manifold', [0, -Math.cos(LEAN), Math.sin(LEAN)], 4000],
  ['bearing-housing', 'left-turbine-housing', BACK, 4400],
  ['left-compressor-housing', 'bearing-housing', BACK, 3600],
  ['air-pipe', 'left-compressor-housing', BACK, 1500],
  ['left-charge-pipe', 'left-compressor-housing', BACK, 1250],
  ['left-charge-pipe', 'charge-air-cooler', LEFT, 400],
  ['left-cold-pipe', 'charge-air-cooler', LEFT, 580],
  ['left-cold-pipe', 'throttle', BACK, 460],
  ['throttle', 'left-intake-manifold', BACK, 1300],
  ['left-intake-manifold', 'left-cylinder-head', [0, Math.SQRT1_2, -Math.SQRT1_2], 4200],
  ['oil-pump', 'block', [0, 1, 0], 6400],
  ['main-bearing-caps', 'block', [0, 1, 0], 11_000],
  ['vibration-damper', 'crankshaft', BACK, 1500],
])('the %s rests on the %s over its whole joint', (part, support, towards, area) => {
  expect(inPlace.contact([part, support], towards, START)).toBeGreaterThan(area);
});
