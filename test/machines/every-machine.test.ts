import { existsSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import { describe, expect, inject, test } from 'vitest';
import type { Part, Placement } from '../../src/core/machine.ts';
import { engage, settle, turnBy, type Selector } from '../../src/core/selector.ts';
import type { Source } from '../../src/core/source.ts';
import type { MachineState } from '../../src/core/state.ts';
import type { Vector } from '../../src/core/vector.ts';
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
    const { story, drive, selector } = machine;

    expect(new Set(story.map(({ id: step }) => step)).size).toBe(story.length);
    for (const { span: [from, to], parts, settings = [] } of story) {
      expect(to).toBeGreaterThan(from);
      expect(to - from).toBeLessThanOrEqual(drive.cycle);
      expect(parts).not.toEqual([]);
      expect(selector?.settings ?? []).toEqual(expect.arrayContaining([...settings]));
    }
  });

  test('starts with the scenario of the whole machine, then tells each chapter in one go', () => {
    const chapters = machine.story.map(({ chapter }) => chapter);
    const starts = chapters.filter((chapter, i) => i === 0 || chapter !== chapters[i - 1]);

    expect(starts[0]).toBeUndefined();
    expect(new Set(starts).size).toBe(starts.length);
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
    const triangles = [...solids]
      .map(([part, solid]) => solid.numTri() * placementsOf(part, { driveAngle: 0 }).length);
    const file = await toGlb(solids);

    expect(triangles.reduce((sum, count) => sum + count, 0)).toBeLessThan(300_000);
    expect(file.byteLength).toBeLessThan(1_500_000);
  });

  test.each([0, 1, 2, 3, 4, 5, 6, 7])('runs no part into another, at %s eighths of the cycle', async (eighths) => {
    expect(collisionsAt(await solidsOnce(), (eighths / 8) * machine.drive.cycle)).toEqual([]);
  });
});

test('turns every follower smoothly from each setting to any other', () => {
  const { selector } = machine;
  const changes = selector?.settings.flatMap((from) => selector.settings.map((to) => ({ selector, from, to }))) ?? [];

  for (const change of changes) expect(change).toSatisfy(isSmooth);
});

describe('a machine pulled apart', () => {
  const parts = Object.entries(machine.parts).map(([part, { explode }]) => ({ part, ways: waysOf(explode) }));

  test('sends each copy its own way, or all of them together', () => {
    const counted = parts.filter(({ ways }) => ways.length > 1)
      .map(({ part, ways }) => [ways.length, placementsOf(part, { driveAngle: 0 }).length]);

    for (const [ways, copies] of counted) expect(ways).toBe(copies);
  });

  test('only opens in a step what the step shows and what the cut of the machine saws', () => {
    for (const { parts, sawn = [] } of machine.story) {
      expect(parts).toEqual(expect.arrayContaining([...sawn]));
      expect(machine.cut?.parts ?? []).toEqual(expect.arrayContaining([...sawn]));
    }
  });

  /** One plane saws all the copies of a part, so it can only follow them if they cross it together. */
  test('keeps the copies of a sawn part together through the cut', () => {
    const sawn = machine.cut?.parts ?? [];
    const towards = machine.cut?.towards ?? [0, 0, 0];
    const distances = parts.filter(({ part }) => sawn.includes(part))
      .map(({ ways }) => ways.map((way) => way.reduce((sum, along, axis) => sum + along * (towards[axis] ?? 0), 0)));

    for (const [first = 0, ...others] of distances) for (const other of others) expect(other).toBeCloseTo(first, 6);
  });
});

/** In steps so small that no follower has the time to turn by a tenth of a radian. */
function isSmooth({ selector, from, to }: { selector: Selector; from: string; to: string }): boolean {
  const STEPS = 4000;
  let selection = engage(settle(selector, 1, from), to);
  return Array.from({ length: STEPS + 1 }).every(() => {
    const { angles } = selection;
    selection = turnBy(selector, selection, selector.passageAngle / STEPS);
    return Object.entries(selection.angles).every(([name, angle]) => Math.abs(angle - (angles[name] ?? NaN)) < 0.1);
  }) && selection.from === to && selection.progress === 1;
}

/** With each of its settings in turn, for a machine that has some. */
function statesAt(driveAngle: number): readonly MachineState[] {
  const { selector } = machine;
  if (!selector) return [{ driveAngle }];
  return selector.settings.map((setting) => ({ driveAngle, selection: settle(selector, driveAngle, setting) }));
}

function placementsOf(part: string, state: MachineState): readonly Placement[] {
  return [machine.pose(state)[part] ?? {}].flat();
}

function waysOf(explode: Part['explode']): readonly Vector[] {
  return explode.flatMap((way) => (typeof way === 'number' ? [] : [way]));
}

/** Round shapes made of flat faces overlap by a few cubic millimetres. */
const FACETS = 20;

/** Two parts that stand still are only looked at when the cycle starts: nothing changes between them afterwards. */
function collisionsAt(solids: ReadonlyMap<string, Solid>, driveAngle: number): string[] {
  const starts = statesAt(0);
  return statesAt(driveAngle).flatMap((state, i) => {
    const placed = [...solids].flatMap(([part, solid]) => {
      const atStart = placementsOf(part, starts[i] ?? state);
      return placementsOf(part, state).map((placement, copy) => ({
        part,
        solid: solid.transform(toMatrix(placement).elements),
        toCheck: driveAngle === 0 || !isDeepStrictEqual(placement, atStart[copy]),
      }));
    });
    return pairs(placed)
      .filter(([one, other]) => one.toCheck || other.toCheck)
      .filter(([one, other]) => boxesMeet(one.solid, other.solid)
        && one.solid.intersect(other.solid).volume() > FACETS)
      .map(([one, other]) => [one.part, 'and', other.part, state.selection?.to ?? ''].join(' ').trim());
  });
}

function pairs<T>(items: readonly T[]): (readonly [T, T])[] {
  return items.flatMap((item, i) => items.slice(i + 1).map((other) => [item, other] as const));
}

function boxesMeet(a: Solid, b: Solid): boolean {
  const [first, second] = [a.boundingBox(), b.boundingBox()];
  return first.min.every((_, axis) => (
    (first.max[axis] ?? 0) >= (second.min[axis] ?? 0) && (second.max[axis] ?? 0) >= (first.min[axis] ?? 0)));
}
