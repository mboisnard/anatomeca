import { describe, expect, test } from 'vitest';
import type { Placement } from '../../src/core/machine.ts';
import { facts } from '../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import { CYCLE } from '../../src/machines/volkswagen-golf-gti-dx/motion.ts';
import type { PartId } from '../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { pose } from '../../src/machines/volkswagen-golf-gti-dx/pose.ts';
import { shapes } from '../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import type { Solid } from '../../src/modelling/solid.ts';
import { toGlb } from '../../tools/glb.ts';

const solids = new Map(Object.entries(shapes).map(([part, build]) => [part as PartId, build()]));

function solidOf(part: PartId): Solid {
  const solid = solids.get(part);
  if (!solid) throw new Error(`No solid for ${part}`);
  return solid;
}

function placementsAt(part: PartId, driveAngle: number): readonly Placement[] {
  const placed = pose({ driveAngle })[part] ?? {};
  return Array.isArray(placed) ? placed as readonly Placement[] : [placed as Placement];
}

test('every part is a closed solid', () => {
  const broken = [...solids].filter(([, solid]) => solid.status() !== 'NoError' || solid.isEmpty());

  expect(broken.map(([part]) => part)).toEqual([]);
});

/** The FIA form declares four minimum weights, which no shape was given: they judge the shapes. */
test.each([
  ['connecting-rod', facts.rodMass.value, 7.85],
  ['crankshaft', facts.crankshaftMass.value, 7.85],
  ['flywheel', facts.flywheelMass.value, 7.85],
  ['piston', facts.pistonMass.value, 2.7],
] as const)('the %s weighs what Volkswagen declared, within a tenth', (part, declared, gramsPerCubicCentimetre) => {
  const mass = (solidOf(part).volume() / 1000) * gramsPerCubicCentimetre;

  expect(mass / declared).toBeGreaterThan(0.9);
  expect(mass / declared).toBeLessThan(1.1);
});

describe('no part runs into another', () => {
  const STEPS = 8;
  /** Meshed teeth touch by design, and round shapes made of flat faces overlap by a few cubic millimetres. */
  const CROSSING = 20;
  const parts = [...solids.keys()].filter((part) => part !== 'timing-belt');

  function placed(driveAngle: number): { part: PartId; solid: Solid }[] {
    return parts.flatMap((part) => placementsAt(part, driveAngle).map(({ position, rotation, scale }) => {
      const turn = ((rotation?.angle ?? 0) * 180) / Math.PI;
      const solid = solidOf(part).scale([...scale ?? [1, 1, 1]]).rotate([turn, 0, 0]);
      return { part, solid: solid.translate([...position ?? [0, 0, 0]]) };
    }));
  }

  function apart(a: Solid, b: Solid): boolean {
    const [first, second] = [a.boundingBox(), b.boundingBox()];
    return [0, 1, 2].some((axis) => (
      (first.max[axis] ?? 0) < (second.min[axis] ?? 0) || (second.max[axis] ?? 0) < (first.min[axis] ?? 0)));
  }

  test.each(Array.from({ length: STEPS }, (_, i) => Math.round((i * 720) / STEPS)))('at %s° of the crankshaft', (degrees) => {
    const all = placed((degrees / 720) * CYCLE);

    const crossings = all.flatMap(({ part, solid }, i) => all.slice(i + 1)
      .filter((other) => !apart(solid, other.solid) && solid.intersect(other.solid).volume() > CROSSING)
      .map((other) => `${part} and ${other.part}`));

    expect(crossings).toEqual([]);
  });
});

test('the machine stays within its budget', async () => {
  const triangles = [...solids].reduce((sum, [part, solid]) => sum + solid.numTri() * placementsAt(part, 0).length, 0);
  const file = await toGlb([...solids]);

  expect(triangles).toBeLessThan(300_000);
  expect(file.byteLength).toBeLessThan(1_500_000);
});
