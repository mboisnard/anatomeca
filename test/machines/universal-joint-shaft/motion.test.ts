import { expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import { speedRatio } from '../../../src/core/mechanisms/universal-joint.ts';
import { cross, dot, type Vector } from '../../../src/core/vector.ts';
import { facts } from '../../../src/machines/universal-joint-shaft/facts.ts';
import {
  HALFWAY,
  pinsAt,
  propellerSpeed,
  SLANTED,
  STRAIGHT,
  wheelJointAt,
} from '../../../src/machines/universal-joint-shaft/motion.ts';

const SIDEWAYS: Vector = [0, 0, 1];
const EVERY_10_DEGREES = Array.from({ length: 36 }, (_, i) => i * 10);

test('the output shaft turns exactly as the input shaft, at every moment', () => {
  const start = pinsAt(0).output;
  const phase = toDegrees(Math.atan2(start[2], start[1]));

  for (const degrees of EVERY_10_DEGREES) {
    const [, y, z] = pinsAt(toRadians(degrees)).output;
    const lag = toDegrees(Math.atan2(z, y)) - phase - degrees;

    expect(Math.abs(lag - 360 * Math.round(lag / 360))).toBeLessThan(1e-9);
  }
});

test('the slanted shaft speeds up twice and slows down twice per turn', () => {
  const speeds = EVERY_10_DEGREES.map((degrees) => propellerSpeed(toRadians(degrees)));
  const peaks = speeds.filter((speed, i) => speed > (speeds.at(i - 1) ?? 0) && speed > (speeds[(i + 1) % 36] ?? 0));

  expect(peaks).toHaveLength(2);
});

test('the slanted shaft is never more than about 4° ahead or behind', () => {
  const leads = EVERY_10_DEGREES.map((degrees) => {
    const { propeller } = pinsAt(toRadians(degrees));
    const [across, along] = [dot(propeller, SIDEWAYS), dot(propeller, cross(SIDEWAYS, SLANTED))];
    const lead = toDegrees(Math.atan2(-along, across)) - degrees;
    return Math.abs(lead - 360 * Math.round(lead / 360));
  });

  expect(Math.max(...leads)).toBeGreaterThan(3.9);
  expect(Math.max(...leads)).toBeLessThan(4.2);
});

test('the driving fork of the second joint lies flat when that of the first one stands upright', () => {
  const { input, propeller } = pinsAt(Math.PI);

  expect(Math.abs(dot(input, [0, 1, 0]))).toBeCloseTo(1);
  expect(Math.abs(dot(propeller, SIDEWAYS))).toBeCloseTo(1);
  expect(propellerSpeed(Math.PI)).toBeCloseTo(facts.highestSpeed.value, 0);
  expect(propellerSpeed(Math.PI / 2)).toBeCloseTo(facts.lowestSpeed.value, 0);
});

test('with its forks a quarter turn apart, the shaft would double the variation instead', () => {
  const [bend, input] = [toRadians(facts.bend.value), facts.inputSpeed.value];
  const outputs = EVERY_10_DEGREES.map((degrees) => {
    const { propeller } = pinsAt(toRadians(degrees));
    // The fork that drives the second joint, moved by a quarter turn around the shaft
    const moved = cross(SLANTED, propeller);
    return propellerSpeed(toRadians(degrees)) * speedRatio(bend, Math.acos(dot(moved, cross(SIDEWAYS, SLANTED))));
  });

  expect(Math.max(...outputs)).toBeCloseTo(input / Math.cos(bend) ** 2, 6);
  expect(Math.max(...outputs)).toBeCloseTo(facts.misassembledSpeed.value, 0);
});

test('the cross rocks from square with one shaft to square with the other', () => {
  for (const [degrees, shaft] of [[0, STRAIGHT], [90, SLANTED], [180, STRAIGHT], [270, SLANTED]] as const) {
    const { input, propeller } = pinsAt(toRadians(degrees));

    expect(Math.abs(dot(cross(input, propeller), shaft))).toBeCloseTo(1);
  }
});

test('every ball stays in the plane halfway between the two shafts', () => {
  for (const { balls } of EVERY_10_DEGREES.map((degrees) => wheelJointAt(toRadians(degrees)))) {
    expect(balls).toHaveLength(6);
    for (const ball of balls) expect(dot(ball, HALFWAY)).toBeCloseTo(0, 6);
  }
});
