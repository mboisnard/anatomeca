import { describe, expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import type { Placement } from '../../../src/core/machine.ts';
import { engage, settle, turnBy } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import type { Gear } from '../../../src/machines/renault-twingo-jh1/gears.ts';
import { selector } from '../../../src/machines/renault-twingo-jh1/motion.ts';
import type { PartId } from '../../../src/machines/renault-twingo-jh1/parts.ts';
import { pose } from '../../../src/machines/renault-twingo-jh1/pose.ts';
import { shapes } from '../../../src/machines/renault-twingo-jh1/shapes/index.ts';
import { SHIFT_ANGLE, STAGES } from '../../../src/machines/renault-twingo-jh1/shift.ts';
import { union, type Solid } from '../../../src/modelling/solid.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

/** In degrees around its own axis, then in millimetres along the shafts. */
interface Push {
  slip?: number;
  slide?: number;
}

function moved({ position: [x, y, z] = [0, 0, 0], rotation }: Placement, { slip = 0, slide = 0 }: Push): Placement {
  const turned = rotation && { ...rotation, angle: rotation.angle + toRadians(slip) };
  return { position: [x + slide, y, z], ...turned && { rotation: turned } };
}

/** Every copy of a part where it stands in this state, after something pushed it. */
function placed(part: PartId, state: MachineState, push: Push = {}): Solid {
  const solid = shapes[part]();
  return union(...[pose(state)[part] ?? {}].flat()
    .map((placement) => solid.transform(toMatrix(moved(placement, push)).elements)));
}

/** Volume where two parts would be in the same place, in cubic millimetres. */
function overlap([still, pushed]: readonly [PartId, PartId], state: MachineState, push?: Push): number {
  return placed(still, state).intersect(placed(pushed, state, push)).volume();
}

function inGear(gear: Gear, degrees: number): MachineState {
  const driveAngle = toRadians(degrees);
  return { driveAngle, selection: settle(selector, driveAngle, gear) };
}

/** What locks a wheel leaves it no more than this play, in degrees. */
const PLAY = 2;

describe.each([
  ['first-primary', 'first-secondary', 'first'],
  ['second-primary', 'second-secondary', 'second'],
  ['third-primary', 'third-secondary', 'third'],
  ['fourth-primary', 'fourth-secondary', 'fourth'],
  ['fifth-secondary', 'fifth-primary', 'fifth'],
  ['reverse-primary', 'reverse-idler', 'reverse'],
  ['third-fourth-sleeve', 'reverse-idler', 'reverse'],
  ['secondary-shaft', 'differential-ring', 'third'],
  ['planet', 'left-side-gear', 'third'],
  ['planet', 'right-side-gear', 'third'],
  ['first-second-sleeve', 'first-secondary', 'first'],
  ['first-second-sleeve', 'second-secondary', 'second'],
  ['third-fourth-sleeve', 'third-secondary', 'third'],
  ['third-fourth-sleeve', 'fourth-secondary', 'fourth'],
  ['fifth-sleeve', 'fifth-primary', 'fifth'],
  ['first-second-sleeve', 'first-second-hub', 'first'],
  ['third-fourth-sleeve', 'third-fourth-hub', 'reverse'],
  ['fifth-sleeve', 'fifth-hub', 'fifth'],
] as const)('the teeth of the %s and of the %s', (driver, driven, gear) => {
  test.each([0, 7, 14, 21, 28, 35])(`run through nothing in ${gear}, when the engine is at %s°`, (degrees) => {
    expect(overlap([driver, driven], inGear(gear, degrees))).toBeLessThan(1);
  });

  test(`hold each other in ${gear}: neither can turn alone, in either direction`, () => {
    for (const slip of [PLAY, -PLAY]) {
      expect(overlap([driver, driven], inGear(gear, 0), { slip })).toBeGreaterThan(5);
    }
  });
});

test.each([
  ['first-second-sleeve', 'first-secondary'],
  ['first-second-sleeve', 'second-secondary'],
  ['third-fourth-sleeve', 'third-secondary'],
  ['third-fourth-sleeve', 'fourth-secondary'],
  ['fifth-sleeve', 'fifth-primary'],
  ['third-fourth-sleeve', 'reverse-idler'],
] as const)('in neutral, the %s leaves the %s free', (sleeve, wheel) => {
  for (const slip of [0, 1, 2, 3, 4, 5]) {
    expect(overlap([sleeve, wheel], inGear('neutral', 0), { slip })).toBeLessThan(1);
  }
});

/** While a gear engages, at a moment of the change from 0 to 1. */
function during(from: Gear, to: Gear, progress: number): MachineState {
  const leaving = engage(settle(selector, 1.234, from), to);
  return { driveAngle: 0, selection: turnBy(selector, leaving, progress * SHIFT_ANGLE) };
}

describe.each([
  ['third', 'first', 'first-second-sleeve', 1],
  ['third', 'second', 'first-second-sleeve', -1],
  ['second', 'third', 'third-fourth-sleeve', 1],
  ['second', 'fourth', 'third-fourth-sleeve', -1],
  ['fourth', 'fifth', 'fifth-sleeve', 1],
] as const)('from %s to %s, the ring', (from, to, sleeve, side) => {
  const push = { slide: side * 2 };

  test('bars the way of the sleeve while the cones rub', () => {
    expect(overlap(['synchro-ring', sleeve], during(from, to, STAGES.match[0]), push)).toBeGreaterThan(5);
  });

  test('lets it through once the speeds match', () => {
    expect(overlap(['synchro-ring', sleeve], during(from, to, STAGES.engage[0]), push)).toBeLessThan(1);
  });
});
