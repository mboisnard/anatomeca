import { isDeepStrictEqual } from 'node:util';
import { describe, expect, test } from 'vitest';
import type { Vector } from '../../../src/core/vector.ts';
import { DISTRIBUTOR_LEAN } from '../../../src/machines/renault-4-gtl-1128/layout.ts';
import { parts, type PartId } from '../../../src/machines/renault-4-gtl-1128/parts.ts';
import { plugAxis } from '../../../src/machines/renault-4-gtl-1128/passages.ts';
import { pose } from '../../../src/machines/renault-4-gtl-1128/pose.ts';
import { union } from '../../../src/modelling/solid.ts';
import { airReaches } from '../crankcase.ts';
import { restingShare } from '../resting.ts';
import { passages, START } from './streams.ts';

const TO_THE_CHAIN: Vector = [-1, 0, 0];
const TO_THE_FLYWHEEL: Vector = [1, 0, 0];
const UP: Vector = [0, 1, 0];
const DOWN: Vector = [0, -1, 0];
const RIGHT: Vector = [0, 0, 1];
const LEFT: Vector = [0, 0, -1];

interface Joint {
  on: readonly PartId[];
  /** From the part to what holds it. */
  towards: Vector;
  /** Less than most of the face only touches, and why. */
  exception?: { share: number; reason: string };
}

/** What each part that never moves is bolted to, and which way it is pressed. */
const JOINTS: Partial<Record<PartId, Joint>> = {
  'cylinder-liner': { on: ['block'], towards: DOWN },
  'main-bearing-caps': {
    on: ['block'],
    towards: UP,
    exception: { share: 0.8, reason: 'Their bolts go through holes that are a little wider' },
  },
  'oil-sump': { on: ['block', 'main-bearing-caps'], towards: UP },
  'timing-cover': {
    on: ['block', 'main-bearing-caps', 'oil-sump'],
    towards: TO_THE_FLYWHEEL,
    exception: { share: 0.8, reason: 'Its screws go through holes, and it goes on past the corner of the block' },
  },
  'camshaft-plate': {
    on: ['block'],
    towards: TO_THE_FLYWHEEL,
    exception: { share: 0.5, reason: 'It covers the bearing of the camshaft, whose shoulder it holds' },
  },
  'chain-tensioner': { on: ['block'], towards: TO_THE_FLYWHEEL },
  'head-gasket': {
    on: ['block', 'cylinder-liner'],
    towards: DOWN,
    exception: { share: 0.6, reason: 'The block is open under it, around the liners and above the tappets' },
  },
  'cylinder-head': {
    on: ['head-gasket'],
    towards: DOWN,
    exception: { share: 0.7, reason: 'Its chambers are hollow, and it goes on past the block on the side of the manifold' },
  },
  'rocker-shaft': { on: ['cylinder-head'], towards: DOWN },
  'rocker-cover': { on: ['cylinder-head'], towards: DOWN },
  'spark-plug': {
    on: ['cylinder-head'],
    towards: [0, -Math.sin(-plugAxis.angle), -Math.cos(plugAxis.angle)],
    exception: { share: 0.75, reason: 'The hole of its thread is a little wider than its shell' },
  },
  'distributor': { on: ['block'], towards: [0, -Math.cos(DISTRIBUTOR_LEAN), -Math.sin(DISTRIBUTOR_LEAN)] },
  'manifold': { on: ['cylinder-head'], towards: RIGHT },
  'carburettor': { on: ['manifold'], towards: DOWN },
  'air-filter': {
    on: ['carburettor'],
    towards: DOWN,
    exception: { share: 0.03, reason: 'A wide can stands on the narrow mouth of the carburettor' },
  },
  'fuel-pump': {
    on: ['block'],
    towards: LEFT,
    exception: { share: 0.6, reason: 'It closes the hole of its lever' },
  },
  'oil-pump': {
    on: ['block'],
    towards: UP,
    exception: { share: 0.75, reason: 'The shaft and the screws go through holes' },
  },
  'oil-filter': { on: ['block'], towards: LEFT },
  'water-pump': {
    on: ['cylinder-head'],
    towards: TO_THE_CHAIN,
    exception: { share: 0.55, reason: 'Its wheel stands higher than the head, and it closes a hollow of the head' },
  },
  'belt-tensioner': {
    on: ['water-pump'],
    towards: TO_THE_CHAIN,
    exception: { share: 0.03, reason: 'A long arm held on one stud' },
  },
};

/** What has no flat joint: slipped over what holds it, screwed into it or pressed around it. */
const SLEEVES: Partial<Record<PartId, readonly PartId[]>> = {
  'crankshaft-seal': ['block', 'main-bearing-caps'],
  'ignition-leads': ['distributor', 'spark-plug'],
};

function neverMoves(part: PartId): boolean {
  const { [part]: start } = pose(START);
  return [0.7, 2.9, 5].every((driveAngle) => isDeepStrictEqual(pose({ driveAngle })[part], start));
}

function isPart(id: string): id is PartId {
  return id in parts;
}
const fixed = Object.keys(parts).filter(isPart).filter((part) => part !== 'block' && neverMoves(part));

function placed(...ids: readonly PartId[]) {
  return union(...ids.map((part) => passages.placed(part, START)));
}

describe('what holds the engine together', () => {
  test('is known for each part that never moves, the block apart', () => {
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
});

/** What stands between the inside of the engine, where the oil is, and the air. */
const WALLS: readonly PartId[] = [
  'block',
  'cylinder-liner',
  'piston',
  'piston-rings',
  'crankshaft',
  'crankshaft-seal',
  'main-bearing-caps',
  'flywheel',
  'camshaft',
  'camshaft-pulley',
  'timing-cover',
  'oil-sump',
  'head-gasket',
  'cylinder-head',
  'rocker-cover',
  'inlet-valve',
  'exhaust-valve',
  'spark-plug',
  'distributor',
  'distributor-rotor',
  'distributor-gear',
  'fuel-pump',
  'oil-filter',
];

test('the crankcase is closed: no air goes from the sump to the outside, nor through the rocker cover', () => {
  const room = { min: [-240, -140, -130], max: [240, 370, 230] } as const;

  expect(airReaches(placed(...WALLS), room, [-60, -100, 40])).toBe(false);
});
