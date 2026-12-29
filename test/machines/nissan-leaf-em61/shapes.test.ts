import { describe, expect, test } from 'vitest';
import { settle } from '../../../src/core/selector.ts';
import type { MachineState } from '../../../src/core/state.ts';
import type { Vector } from '../../../src/core/vector.ts';
import { facts } from '../../../src/machines/nissan-leaf-em61/facts.ts';
import { selector, type Situation } from '../../../src/machines/nissan-leaf-em61/motion.ts';
import type { PartId } from '../../../src/machines/nissan-leaf-em61/parts.ts';
import { pose } from '../../../src/machines/nissan-leaf-em61/pose.ts';
import { shapes } from '../../../src/machines/nissan-leaf-em61/shapes/index.ts';
import { InPlace } from '../in-place.ts';

const inPlace = new InPlace(shapes, pose);
const [TO_THE_REDUCER, TO_THE_RESOLVER]: readonly Vector[] = [[1, 0, 0], [-1, 0, 0]];
const [DOWN, UP]: readonly Vector[] = [[0, -1, 0], [0, 1, 0]];

function at(driveAngle: number, situation: Situation = 'straight'): MachineState {
  return { driveAngle, selection: settle(selector, driveAngle, situation) };
}

/** In square millimetres. */
function contact(pair: readonly [PartId, PartId], direction: Vector = [0, 0, 0]): number {
  return inPlace.contact(pair, direction, at(0));
}

test.each([
  ['rear-cover', 'housing', 5000],
  ['housing', 'front-plate', 5000],
  ['stator-core', 'housing', 3000],
  ['front-plate', 'inner-case', 5000],
  ['inner-case', 'outer-case', 5000],
  ['terminal-lid', 'rear-cover', 1000],
  ['resolver-cap', 'rear-cover', 1000],
  ['cover-seal', 'housing', 500],
  ['bearing-retainer', 'front-plate', 1000],
  ['bearing-retainer', 'front-bearing', 500],
  ['resolver-stator', 'rear-cover', 500],
  ['ring-gear', 'differential-case', 5000],
  ['ring-bolts', 'ring-gear', 1000],
  ['left-side-gear', 'differential-case', 300],
] as const)('the %s lies on the %s, towards the reducer', (part, support, area) => {
  expect(contact([part, support], TO_THE_REDUCER)).toBeGreaterThan(area);
});

test.each([
  ['power-cable', 'rear-cover', 500],
  ['ground-brush', 'outer-case', 1000],
  ['ground-brush', 'intermediate-shaft', 50],
  ['parking-guide', 'inner-case', 300],
  ['case-screws', 'outer-case', 1000],
  ['case-screws', 'inner-case', 500],
  ['right-side-gear', 'differential-case', 300],
] as const)('the %s lies on the %s, towards the resolver', (part, support, area) => {
  expect(contact([part, support], TO_THE_RESOLVER)).toBeGreaterThan(area);
});

test.each([
  ['front-bearing', 'front-plate', 'motor-shaft'],
  ['rear-bearing', 'rear-cover', 'motor-shaft'],
  ['gear-bearing', 'inner-case', 'motor-pinion'],
  ['gear-bearing', 'outer-case', 'motor-pinion'],
  ['shaft-bearing', 'inner-case', 'intermediate-shaft'],
  ['shaft-bearing', 'outer-case', 'intermediate-shaft'],
  ['axle-bearing', 'inner-case', 'differential-case'],
  ['axle-bearing', 'outer-case', 'differential-case'],
] as const)('the %s sits in the %s and carries the %s', (bearing, seat, shaft) => {
  expect(contact([bearing, seat], DOWN)).toBeGreaterThan(500);
  expect(contact([bearing, shaft], UP)).toBeGreaterThan(300);
});

test.each([
  ['parking-actuator', 'inner-case', 500],
  ['parking-rod', 'parking-guide', 5],
  ['parking-pawl', 'parking-guide', 50],
  ['rotor-core', 'motor-shaft', 1000],
  ['intermediate-wheel', 'intermediate-shaft', 500],
  ['parking-wheel', 'motor-pinion', 300],
] as const)('the %s rests on the %s', (part, support, area) => {
  expect(contact([part, support], DOWN)).toBeGreaterThan(area);
});

/** What locks two gears leaves them no more than this play, in degrees. */
const PLAY = 2;

describe.each([
  ['motor-shaft', 'motor-pinion', 'straight'],
  ['motor-pinion', 'intermediate-wheel', 'straight'],
  ['intermediate-shaft', 'ring-gear', 'straight'],
  ['planet', 'left-side-gear', 'bend'],
  ['planet', 'right-side-gear', 'bend'],
] as const)('the teeth of the %s and of the %s', (driver, driven, situation) => {
  test.each([0, 0.4, 1.1, 2.3, 7.9, 31])('run through nothing, when the motor is at %s rad', (angle) => {
    expect(inPlace.overlap([driver, driven], at(angle, situation))).toBeLessThan(2);
  });

  test('hold each other: neither can turn alone, in either direction', () => {
    for (const slip of [PLAY, -PLAY]) {
      expect(inPlace.overlap([driver, driven], at(0, situation), { slip })).toBeGreaterThan(5);
    }
  });
});

test('the pawl leaves the parking wheel free as long as the car drives', () => {
  for (const slip of [0, 5, 10, 15, 20, 25, 30, 35, 40]) {
    expect(inPlace.overlap(['parking-pawl', 'parking-wheel'], at(0), { slip })).toBe(0);
  }
});

test('leaves the published gap between the rotor and the stator', () => {
  const [bore, rotor] = [facts.statorBore.value, facts.rotorDiameter.value];
  const widest = Math.max(...shapes['rotor-core']().boundingBox().max.slice(1)) * 2;

  // A circle made of flat faces is a little narrower than the real one
  expect(Math.abs(widest - rotor)).toBeLessThan(0.1);
  expect(Math.abs((bore - widest) / 2 - facts.airGap.value)).toBeLessThan(0.1);
});

test('has as many magnets as the documents give', () => {
  const magnets = shapes['large-magnets']().decompose().length + shapes['small-magnets']().decompose().length;

  expect(magnets).toBe(facts.magnets.value);
});
