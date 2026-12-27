import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { facts } from '../../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import { flows } from '../../../src/machines/volkswagen-golf-gti-dx/gases.ts';
import { distributorDrive } from '../../../src/machines/volkswagen-golf-gti-dx/layout.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { HEAD_BACK, OUTLET, PLENUM } from '../../../src/machines/volkswagen-golf-gti-dx/passages.ts';
import { pose } from '../../../src/machines/volkswagen-golf-gti-dx/pose.ts';
import { shapes } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/index.ts';
import { SHAFT_JOURNAL } from '../../../src/machines/volkswagen-golf-gti-dx/shapes/timing.ts';
import { boxBetween, cylinderY, union, type Solid } from '../../../src/modelling/solid.ts';
import { smoothLine, tube } from '../../../src/modelling/tube.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

/** Grams per cubic centimetre. */
const [STEEL, ALUMINIUM] = [7.85, 2.7];

/** The FIA form declares four minimum weights: they judge the outlines, which come from photos. */
test.each([
  ['connecting-rod', facts.rodMass.value, STEEL],
  ['crankshaft', facts.crankshaftMass.value, STEEL],
  ['flywheel', facts.flywheelMass.value, STEEL],
  ['piston', facts.pistonMass.value, ALUMINIUM],
] as const)('the %s weighs what Volkswagen declared, within a tenth', (part, declared, density) => {
  const mass = (shapes[part]().volume() / 1000) * density;

  expect(mass / declared).toBeGreaterThan(0.9);
  expect(mass / declared).toBeLessThan(1.1);
});

/** Every copy of a part where it stands at this angle, after it slipped by some degrees around its own axis. */
function placed(part: PartId, driveAngle: number, slip = 0): Solid[] {
  const solid = shapes[part]();
  return [pose({ driveAngle })[part] ?? {}].flat().map(({ position, rotation }) => {
    const turned = rotation && { ...rotation, angle: rotation.angle + toRadians(slip) };
    return solid.transform(toMatrix({ ...position && { position }, ...turned && { rotation: turned } }).elements);
  });
}

/** Volume where two parts would be in the same place, in cubic millimetres. */
function overlap([driver, driven]: readonly [PartId, PartId], driveAngle: number, slip = 0): number {
  const wheel = union(...placed(driven, driveAngle, slip));
  return placed(driver, driveAngle).reduce((sum, solid) => sum + solid.intersect(wheel).volume(), 0);
}

describe.each([
  ['intermediate-shaft', 'distributor-rotor', 2],
  ['timing-belt', 'crankshaft-sprocket', 1],
  ['timing-belt', 'camshaft-sprocket', 1],
  ['timing-belt', 'intermediate-shaft', 1],
] as const)('the teeth of the %s and of the %s', (driver, driven, slip) => {
  test.each([0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50])('mesh when the crankshaft is at %s°', (degrees) => {
    expect(overlap([driver, driven], toRadians(degrees))).toBeLessThan(0.5);
  });

  test('hold each other: neither can turn alone, in either direction', () => {
    const free = overlap([driver, driven], 0);

    expect(overlap([driver, driven], 0, slip)).toBeGreaterThan(free + 1);
    expect(overlap([driver, driven], 0, -slip)).toBeGreaterThan(free + 1);
  });
});

test('the intermediate shaft slides into the block through its own bearing', () => {
  const { teeth, radius, helix } = distributorDrive.shaft;
  const toothHeight = (2 * radius * Math.cos(helix)) / teeth;

  expect(radius + toothHeight).toBeLessThan(SHAFT_JOURNAL);
});

/** The air outside a plugged part, then the air caught inside it. Any other pocket would come third. */
function airAround(plugged: Solid): (number | undefined)[] {
  const around = boxBetween([-300, 100, -400], [300, 550, 0]);
  return around.subtract(plugged).decompose().map((air) => air.volume()).sort((a, b) => b - a);
}

const headFacePlug = boxBetween([-250, 200, HEAD_BACK - 1], [250, 360, HEAD_BACK + 20]);

const castings = (['intake-manifold', 'cylinder-head', 'exhaust-manifold'] as const)
  .map((part) => [part, shapes[part]()] as const);

/** A leak test sees one volume only: a pipe full of metal would go unnoticed. */
test.each(flows.map((flow, i) => ({ ...flow, i })))('no casting stands in the way of stream $i, of $tone', ({ path }) => {
  const thread = tube(smoothLine(path, 12), { radius: 3, steps: 60, sides: 8 });

  const blocked = castings.filter(([, casting]) => thread.intersect(casting).volume() > 1);
  expect(blocked.map(([part]) => part)).toEqual([]);
});

test('the intake manifold does not leak: plugged, its inside is cut off from the outside', () => {
  const throttlePlug = boxBetween([PLENUM.to + 7, 380, -200], [PLENUM.to + 20, 500, -20]);

  const [outside, inside] = airAround(union(shapes['intake-manifold'](), headFacePlug, throttlePlug));

  // The chamber alone, 38 mm in radius less its wall, over 180 mm
  expect(inside).toBeGreaterThan(Math.PI * 34 ** 2 * 180);
  expect(outside).toBeGreaterThan(inside ?? Infinity);
});

test('the exhaust manifold does not leak: plugged, its inside is cut off from the outside', () => {
  const outletPlug = cylinderY(100, -1, 10)
    .rotate([180 + OUTLET.lean, 0, 0])
    .translate([0, OUTLET.y, OUTLET.z]);

  const [outside, inside] = airAround(union(shapes['exhaust-manifold'](), headFacePlug, outletPlug));

  // Four arms of at least 100 mm, as wide as the narrow side of a port
  expect(inside).toBeGreaterThan(4 * Math.PI * 13 ** 2 * 100);
  expect(outside).toBeGreaterThan(inside ?? Infinity);
});
