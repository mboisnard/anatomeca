import { expect, test } from 'vitest';
import { pitchRadius } from '../../src/core/mechanisms/belt.ts';
import { rod } from '../../src/modelling/connecting-rod.ts';
import { hollowPin, ringedPiston, ringSet } from '../../src/modelling/piston.ts';
import { poppetValve } from '../../src/modelling/poppet-valve.ts';
import { cylinderX, cylinderY, type Solid } from '../../src/modelling/solid.ts';
import { toothedLink, toothedWheel, type BeltProfile } from '../../src/modelling/toothed-belt.ts';

/** Drawn with other dimensions than those of the first machine: nothing of it may be left in the shape. */
const RINGS = [{ top: 26, height: 1.5 }, { top: 20, height: 1.5 }, { top: 14, height: 3 }];
const PISTON = { diameter: 90, crown: 32, skirt: 24, pinDiameter: 22, rings: RINGS, hollow: cylinderY(30, 31, 33) };
const ROD = { length: 137, width: 19, bigEndDiameter: 47, journalDiameter: 43, pinDiameter: 22 };
const BELT: BeltProfile = {
  pitch: 12.7,
  width: 25,
  height: 4.3,
  toothHeight: 2.29,
  toothWidth: 6.12,
  flank: Math.PI / 9,
  pitchLine: 0.686,
};

function overlap(one: Solid, other: Solid): number {
  return one.intersect(other).volume();
}

test('a valve has the diameter and the length it is given, with the tip of its stem at the origin', () => {
  const { min, max } = poppetValve({ headDiameter: 26, stemDiameter: 7, length: 104 }).boundingBox();

  expect(max[0] - min[0]).toBeCloseTo(26, 1);
  expect([min[1], max[1]]).toEqual([expect.closeTo(-104, 3), expect.closeTo(0, 3)]);
});

test('a rod turns on its journal, holds its pin, and is as wide as asked', () => {
  const solid = rod(ROD);
  const { min, max } = solid.boundingBox();

  expect(solid.decompose()).toHaveLength(1);
  expect(max[0] - min[0]).toBeCloseTo(19, 1);
  expect(overlap(solid, cylinderX(43 / 2, -30, 30))).toBe(0);
  expect(overlap(solid, hollowPin(22, 60).translate([0, 137, 0]))).toBe(0);
});

test('a piston holds its pin and its rings, and leaves room for the rod', () => {
  const piston = ringedPiston(PISTON);

  expect(piston.decompose()).toHaveLength(1);
  expect(piston.boundingBox()).toMatchObject({ min: [expect.anything(), expect.closeTo(-24, 3), expect.anything()] });
  expect(overlap(piston, hollowPin(22, 60))).toBe(0);
  expect(overlap(piston, ringSet(90.05, RINGS))).toBe(0);
  expect(overlap(piston, rod(ROD).translate([0, -137, 0]))).toBe(0);
});

test('the teeth of a belt of another pitch go into the grooves of its wheel, and hold it', () => {
  const wheel = toothedWheel(BELT, 20, 10);
  const link = toothedLink(BELT).rotate([-90, 0, 0]).translate([0, pitchRadius(20, 12.7), 0]);

  expect(overlap(wheel, link)).toBeLessThan(0.5);
  expect(overlap(wheel.rotate([3, 0, 0]), link)).toBeGreaterThan(5);
});
