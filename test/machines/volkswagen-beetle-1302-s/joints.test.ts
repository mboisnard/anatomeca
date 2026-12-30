import { isDeepStrictEqual } from 'node:util';
import { describe, expect, test } from 'vitest';
import type { Vector } from '../../../src/core/vector.ts';
import { parts, type PartId } from '../../../src/machines/volkswagen-beetle-1302-s/parts.ts';
import { pose } from '../../../src/machines/volkswagen-beetle-1302-s/pose.ts';
import { DISTRIBUTOR, JACKET, PLUG } from '../../../src/machines/volkswagen-beetle-1302-s/stations.ts';
import { union } from '../../../src/modelling/solid.ts';
import { airReaches } from '../crankcase.ts';
import { restingShare } from '../resting.ts';
import { passages, START } from './streams.ts';

const PULLEY_END: Vector = [-1, 0, 0];
const FLYWHEEL_END: Vector = [1, 0, 0];
const UP: Vector = [0, 1, 0];
const DOWN: Vector = [0, -1, 0];
const RIGHT: Vector = [0, 0, 1];
/** From a head to the crankshaft, seen on the right bank. The left one is the same part, turned round. */
const INWARDS: Vector = [0, 0, -1];

const CRANKCASE = ['right-crankcase', 'left-crankcase'] as const;

interface Joint {
  on: readonly PartId[];
  /** From the part to what holds it. */
  towards: Vector;
  /** Less than most of the face only touches, and why. */
  exception?: { share: number; reason: string };
}

/** What each part that never moves is bolted to, and which way it is pressed. */
const JOINTS: Partial<Record<PartId, Joint>> = {
  'left-crankcase': { on: ['right-crankcase'], towards: RIGHT },
  'crankshaft-seal': { on: CRANKCASE, towards: PULLEY_END },
  'cylinder': { on: CRANKCASE, towards: INWARDS },
  'cylinder-head': {
    on: ['cylinder'],
    towards: INWARDS,
    exception: { share: 0.8, reason: 'The bosses of its studs are outside the shoulder of the cylinders' },
  },
  'head-nuts': { on: ['cylinder-head'], towards: INWARDS },
  'rocker-shaft': { on: ['cylinder-head'], towards: INWARDS },
  'rocker-cover': { on: ['cylinder-head'], towards: INWARDS },
  'pushrod-tube': { on: CRANKCASE, towards: INWARDS },
  'spark-plug': {
    on: ['cylinder-head'],
    towards: [0, -Math.sin(PLUG.lean), -Math.cos(PLUG.lean)],
    exception: { share: 0.75, reason: 'The hole of its thread is a little wider than its shell' },
  },
  'generator-stand': { on: CRANKCASE, towards: DOWN },
  'generator': {
    on: ['generator-stand'],
    towards: DOWN,
    exception: { share: 0.4, reason: 'It is round, and lies in a cradle as wide as itself' },
  },
  'fan-cover': {
    on: ['fan-housing'],
    towards: FLYWHEEL_END,
    exception: { share: 0.1, reason: 'It closes the hole by which the fan goes out: only its edge and its lugs touch' },
  },
  'cylinder-jacket': {
    on: ['fan-housing'],
    towards: UP,
    exception: { share: 0.7, reason: 'Its sheet is folded: two thin edges meet' },
  },
  'cooler-box': { on: ['fan-housing'], towards: PULLEY_END },
  'oil-cooler': { on: CRANKCASE, towards: DOWN },
  'oil-pump': { on: CRANKCASE, towards: FLYWHEEL_END },
  'oil-strainer': {
    on: CRANKCASE,
    towards: UP,
    exception: { share: 0.45, reason: 'It closes the hole by which the strainer goes out: only its edge touches' },
  },
  'fuel-pump': { on: CRANKCASE, towards: DOWN },
  'distributor': {
    on: CRANKCASE,
    towards: [0, -Math.cos(DISTRIBUTOR.lean), Math.sin(DISTRIBUTOR.lean)],
    exception: { share: 0.75, reason: 'Its clamp goes on past its seat' },
  },
  'carburettor': { on: ['intake-pipe'], towards: DOWN },
  'intake-stubs': {
    on: ['cylinder-head'],
    towards: DOWN,
    exception: { share: 0.8, reason: 'Its port is a little narrower than that of the head' },
  },
  'muffler': { on: ['cylinder-head'], towards: FLYWHEEL_END },
  'heat-exchangers': { on: ['cylinder-head'], towards: PULLEY_END },
  'ignition-coil': { on: ['fan-housing'], towards: FLYWHEEL_END },
};

/** What has no flat joint: slipped over what holds it, screwed into it or pressed around it. */
const SLEEVES: Partial<Record<PartId, readonly PartId[]>> = {
  'main-bearings': CRANKCASE,
  'cylinder-studs': CRANKCASE,
  'cover-clip': ['cylinder-head', 'rocker-cover'],
  'fan-housing': ['cylinder-jacket', 'fan-cover'],
  'intake-pipe': ['intake-sleeves', 'carburettor'],
  'intake-sleeves': ['intake-pipe', 'intake-stubs'],
  'ignition-leads': ['distributor', 'spark-plug', 'ignition-coil'],
};

function neverMoves(part: PartId): boolean {
  const { [part]: start } = pose(START);
  return [0.7, 2.9, 5].every((driveAngle) => isDeepStrictEqual(pose({ driveAngle })[part], start));
}

function isPart(id: string): id is PartId {
  return id in parts;
}
const fixed = Object.keys(parts).filter(isPart).filter((part) => part !== 'right-crankcase' && neverMoves(part));

function placed(...ids: readonly PartId[]) {
  return union(...ids.map((part) => passages.placed(part, START)));
}

describe('what holds the engine together', () => {
  test('is known for each part that never moves, one half of the crankcase apart', () => {
    expect([...Object.keys(JOINTS), ...Object.keys(SLEEVES)].sort()).toEqual([...fixed].sort());
  });

  test.each(fixed.filter((part) => part in JOINTS))('the %s lies flat on what holds it', (part) => {
    const { [part]: joint } = JOINTS;
    if (!joint) throw new Error(`No joint for ${part}`);

    expect(restingShare(placed(part), placed(...joint.on), joint.towards))
      .toBeGreaterThan(joint.exception?.share ?? 0.85);
  });

  test.each(fixed.filter((part) => part in SLEEVES))('the %s touches each part that it joins', (part) => {
    for (const holder of SLEEVES[part] ?? []) expect(placed(part).minGap(placed(holder), 5)).toBeLessThan(0.15);
  });

  test('the two legs of the fan housing stand on the sheets of the cylinders', () => {
    const leg = placed('fan-housing').trimByPlane(RIGHT, JACKET.inner);

    expect(restingShare(leg, placed('cylinder-jacket'), DOWN)).toBeGreaterThan(0.7);
  });
});

/** What stands between the inside of the engine, where the oil is, and the air. */
const WALLS: readonly PartId[] = [
  ...CRANKCASE,
  'crankshaft',
  'crankshaft-gears',
  'main-bearings',
  'crankshaft-seal',
  'flywheel',
  'crankshaft-pulley',
  'camshaft',
  'tappet',
  'piston',
  'piston-rings',
  'cylinder',
  'cylinder-studs',
  'pushrod-tube',
  'cylinder-head',
  'head-nuts',
  'rocker-cover',
  'rocker-shaft',
  'inlet-valve',
  'exhaust-valve',
  'spark-plug',
  'oil-pump',
  'oil-pump-gears',
  'oil-strainer',
  'oil-cooler',
  'fuel-pump',
  'generator-stand',
  'distributor',
  'distributor-shaft',
];

test('the crankcase is closed: no air goes from the sump to the outside, not even around the pushrods', () => {
  const room = { min: [-225, -190, -395], max: [175, 300, 395] } as const;

  expect(airReaches(placed(...WALLS), room, [-30, -140, 60])).toBe(false);
});
