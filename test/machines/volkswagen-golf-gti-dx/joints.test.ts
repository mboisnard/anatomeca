import { isDeepStrictEqual } from 'node:util';
import { describe, expect, test } from 'vitest';
import type { Vector } from '../../../src/core/vector.ts';
import {
  beltPlane,
  deckHeight,
  distributorAxis,
  sparkPlugPlacement,
  tensioner,
} from '../../../src/machines/volkswagen-golf-gti-dx/layout.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { parts } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { pose } from '../../../src/machines/volkswagen-golf-gti-dx/pose.ts';
import { shapes } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import { union } from '../../../src/modelling/solid.ts';
import { airReaches } from './crankcase.ts';
import { restingShare } from './resting.ts';
import { placed } from './streams.ts';

const BELT_END: Vector = [-1, 0, 0];
const FLYWHEEL_END: Vector = [1, 0, 0];
const UP: Vector = [0, 1, 0];
const DOWN: Vector = [0, -1, 0];
const BACK: Vector = [0, 0, -1];
const FRONT: Vector = [0, 0, 1];

interface Joint {
  on: readonly PartId[];
  /** From the part to what holds it. */
  towards: Vector;
  /** Less than most of the face only touches, and why. */
  exception?: { share: number; reason: string };
}

const plugLean = sparkPlugPlacement(1).rotation.angle;

/** What each part that never moves is screwed to, and which way it is pressed. */
const JOINTS: Partial<Record<PartId, Joint>> = {
  'main-bearing-caps': { on: ['block'], towards: UP },
  'head-gasket': { on: ['block'], towards: DOWN },
  'cylinder-head': {
    on: ['head-gasket'],
    towards: DOWN,
    exception: { share: 0.7, reason: 'It is the roof of the four cylinders' },
  },
  'camshaft-cover': {
    on: ['cylinder-head'],
    towards: DOWN,
    exception: { share: 0.8, reason: 'The wells of the head bolts open under its edge' },
  },
  'oil-sump': { on: ['block', 'front-seal-flange', 'rear-seal-flange'], towards: UP },
  'front-seal-flange': {
    on: ['block', 'main-bearing-caps'],
    towards: FLYWHEEL_END,
    exception: { share: 0.75, reason: 'It closes the opening of the block under the crankshaft' },
  },
  'rear-seal-flange': {
    on: ['block', 'main-bearing-caps'],
    towards: BELT_END,
    exception: { share: 0.75, reason: 'It closes the opening of the block under the crankshaft' },
  },
  'intermediate-shaft-flange': { on: ['block'], towards: FLYWHEEL_END },
  'belt-cover': {
    on: ['block', 'cylinder-head'],
    towards: FLYWHEEL_END,
    exception: { share: 0.35, reason: 'It is wider than the engine behind it: two screws and a nut hold it' },
  },
  'spark-plug': {
    on: ['cylinder-head'],
    towards: [0, Math.sin(plugLean), -Math.cos(plugLean)],
    exception: { share: 0.8, reason: 'The hole of its thread is a little wider than its shell' },
  },
  'distributor': { on: ['block'], towards: [-distributorAxis[0], -distributorAxis[1], -distributorAxis[2]] },
  'intake-manifold': { on: ['cylinder-head'], towards: FRONT },
  'exhaust-manifold': { on: ['cylinder-head'], towards: FRONT },
  'throttle-body': {
    on: ['intake-manifold'],
    towards: BELT_END,
    exception: { share: 0.8, reason: 'The manifold has one opening for its two bores, and for the metal between them' },
  },
  'oil-filter': { on: ['block'], towards: BACK },
  'coolant-pump': { on: ['block'], towards: BACK },
  'coolant-outlet': { on: ['cylinder-head'], towards: BACK },
  'alternator': { on: ['coolant-pump'], towards: FLYWHEEL_END },
};

/** Soft parts have no flat joint: they are slipped over what holds them, at both ends. */
const SLEEVES: Partial<Record<PartId, readonly PartId[]>> = {
  'ignition-leads': ['distributor', 'spark-plug'],
  'bypass-hose': ['coolant-pump', 'coolant-outlet'],
};

function neverMoves(part: PartId): boolean {
  const { [part]: start } = pose({ driveAngle: 0 });
  return [0.7, 2.9, 5].every((driveAngle) => isDeepStrictEqual(pose({ driveAngle })[part], start));
}

function isPart(id: string): id is PartId {
  return id in parts;
}
const fixed = Object.keys(parts).filter(isPart).filter((part) => part !== 'block' && neverMoves(part));

describe('what holds the engine together', () => {
  test('is known for each part that never moves, the block apart', () => {
    expect([...Object.keys(JOINTS), ...Object.keys(SLEEVES)].sort()).toEqual([...fixed].sort());
  });

  test.each(Object.entries(JOINTS))('the %s lies flat on what holds it', (id, { on, towards, exception }) => {
    const part = Object.keys(JOINTS).filter(isPart).find((known) => known === id);
    if (!part) throw new Error(`No part ${id}`);

    const share = restingShare(placed(part, 0), union(...on.map((holder) => placed(holder, 0))), towards);

    expect(share).toBeGreaterThan(exception?.share ?? 0.85);
  });

  test.each(Object.entries(SLEEVES))('the %s grips what it is slipped over', (id, holders) => {
    const part = fixed.find((known) => known === id);
    if (!part) throw new Error(`No part ${id}`);

    for (const holder of holders) expect(placed(part, 0).minGap(placed(holder, 0), 5)).toBeLessThan(0.15);
  });

  test('includes the pin of the tensioner, screwed into the cylinder head', () => {
    const face = beltPlane + shapes.tensioner().boundingBox().max[0];
    const pin = placed('tensioner', 0).trimByPlane([1, 0, 0], face - 2);

    expect(tensioner[1]).toBeGreaterThan(deckHeight);
    expect(restingShare(pin, placed('cylinder-head', 0), FLYWHEEL_END)).toBeGreaterThan(0.85);
  });
});

/** What stands between the inside of the engine, where the oil is, and the air. */
const WALLS: readonly PartId[] = [
  'block',
  'main-bearing-caps',
  'crankshaft',
  'oil-sump',
  'front-seal-flange',
  'rear-seal-flange',
  'intermediate-shaft',
  'intermediate-shaft-flange',
  'distributor',
  'distributor-rotor',
  'oil-filter',
  'piston',
  'piston-rings',
  'head-gasket',
  'cylinder-head',
  'inlet-valve',
  'exhaust-valve',
  'spark-plug',
  'camshaft',
  'camshaft-cover',
];

test('the crankcase is closed: no air goes from the sump to the outside, not even through the oil returns', () => {
  const walls = union(...WALLS.map((part) => placed(part, 0)));
  const room = { min: [-260, -175, -150], max: [235, 425, 215] } as const;

  expect(airReaches(walls, room, [0, -80, 0])).toBe(false);
});
