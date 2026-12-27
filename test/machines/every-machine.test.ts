import { existsSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, inject, test } from 'vitest';
import type { Machine, Placement } from '../../src/core/machine.ts';
import type { Source } from '../../src/core/source.ts';
import { catalogue } from '../../src/machines/catalogue.ts';
import type { Solid } from '../../src/modelling/solid.ts';
import { sources } from '../../src/sources.ts';
import { toMatrix } from '../../src/viewer/placement.ts';
import { toGlb } from '../../tools/glb.ts';
import { solidsOf } from '../../tools/solids.ts';

declare module 'vitest' {
  interface ProvidedContext {
    machine: string;
  }
}

/** vite.config.ts runs this file once for each machine of the catalogue: a new one has nothing to add here. */
const id = inject('machine');
const entry = catalogue.find(({ card }) => card.id === id);
if (!entry) throw new Error(`No machine ${id} in the catalogue`);
const { card } = entry;
const machine = await entry.load();

describe('a machine of the catalogue', () => {
  let built: Promise<ReadonlyMap<string, Solid>> | undefined;
  /** Built once, by the first test that needs them: it takes seconds, and the others can do without. */
  function solidsOnce(): Promise<ReadonlyMap<string, Solid>> {
    built ??= solidsOf(machine);
    return built;
  }

  test('opens from its own card', () => {
    expect(machine).toMatchObject(card);
  });

  test('has a picture for the home page, made by node --run pictures', () => {
    expect(existsSync(`public/images/${id}.webp`)).toBe(true);
  });

  test('presents facts and groups that exist', () => {
    const parts = Object.values(machine.parts);

    expect(Object.keys(machine.facts)).toEqual(expect.arrayContaining(parts.flatMap(({ facts }) => facts)));
    expect(Object.keys(machine.facts)).toEqual(expect.arrayContaining([...machine.highlights]));
    expect(machine.groups).toEqual(expect.arrayContaining(parts.map(({ group }) => group)));
  });

  test('tells its scenario with steps of their own, that move and show something', () => {
    const { story, drive } = machine;

    expect(new Set(story.map(({ id: step }) => step)).size).toBe(story.length);
    for (const { span: [from, to], parts, answers = parts } of story) {
      expect(to).toBeGreaterThan(from);
      expect(to - from).toBeLessThanOrEqual(drive.cycle);
      expect(parts).not.toEqual([]);
      expect(parts).toEqual(expect.arrayContaining([...answers]));
    }
  });

  test('rests no published value on enthusiast sites alone', () => {
    const registry: Readonly<Record<string, Source>> = sources;
    const weak = Object.entries(machine.facts).filter(([, fact]) => fact.basis === 'published'
      && fact.citations.every(({ source }) => registry[source]?.reliability === 'C'));

    expect(weak.map(([fact]) => fact)).toEqual([]);
  });

  test('has one closed solid for each part', async () => {
    const solids = await solidsOnce();
    const broken = [...solids].filter(([, solid]) => solid.status() !== 'NoError' || solid.isEmpty());

    expect(broken.map(([part]) => part)).toEqual([]);
    expect([...solids.keys()].sort()).toEqual(Object.keys(machine.parts).sort());
  });

  test('stays within the budget of a phone', async () => {
    const solids = await solidsOnce();
    const triangles = [...solids].map(([part, solid]) => solid.numTri() * placementsOf(machine, part, 0).length);
    const file = await toGlb(solids);

    expect(triangles.reduce((sum, count) => sum + count, 0)).toBeLessThan(300_000);
    expect(file.byteLength).toBeLessThan(1_500_000);
  });

  test.each([0, 1, 2, 3, 4, 5, 6, 7])('runs no part into another, at %s eighths of the cycle', async (eighths) => {
    expect(collisionsAt(machine, await solidsOnce(), (eighths / 8) * machine.drive.cycle)).toEqual([]);
  });
});

function placementsOf(machine: Machine, part: string, driveAngle: number): readonly Placement[] {
  return [machine.pose({ driveAngle })[part] ?? {}].flat();
}

/** Round shapes made of flat faces overlap by a few cubic millimetres. */
const FACETS = 20;

/** Two parts that stand still are only looked at when the cycle starts: nothing changes between them afterwards. */
function collisionsAt(machine: Machine, solids: ReadonlyMap<string, Solid>, driveAngle: number): string[] {
  const placed = [...solids].flatMap(([part, solid]) => {
    const atStart = placementsOf(machine, part, 0);
    return placementsOf(machine, part, driveAngle).map((placement, copy) => ({
      part,
      solid: solid.transform(toMatrix(placement).elements),
      toCheck: driveAngle === 0 || !isDeepStrictEqual(placement, atStart[copy]),
    }));
  });

  return placed.flatMap(({ part, solid, toCheck }, i) => placed.slice(i + 1)
    .filter((other) => toCheck || other.toCheck)
    .filter((other) => boxesMeet(solid, other.solid) && solid.intersect(other.solid).volume() > FACETS)
    .map((other) => `${part} and ${other.part}`));
}

function boxesMeet(a: Solid, b: Solid): boolean {
  const [first, second] = [a.boundingBox(), b.boundingBox()];
  return first.min.every((_, axis) => (
    (first.max[axis] ?? 0) >= (second.min[axis] ?? 0) && (second.max[axis] ?? 0) >= (first.min[axis] ?? 0)));
}
