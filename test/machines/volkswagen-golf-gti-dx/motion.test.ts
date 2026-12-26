import { expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { facts } from '../../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import {
  camshaftAngle,
  lobeLift,
  pistonPinHeight,
  valveLift,
  type ValveKind,
} from '../../../src/machines/volkswagen-golf-gti-dx/motion.ts';

const CYLINDERS = [1, 2, 3, 4];
const TOP = facts.stroke.value / 2 + facts.rodLength.value;

function pistonDrop(cylinder: number, degrees: number): number {
  return TOP - pistonPinHeight(cylinder, toRadians(degrees));
}

test.each([[0, 0], [30, 7.42], [60, 26.54], [90, 49.83], [120, 69.74], [180, 86.4]])(
  'at %s° the piston is %s mm below its highest point',
  (degrees, drop) => {
    expect(pistonDrop(1, degrees)).toBeCloseTo(drop, 1);
  },
);

test('pistons 1 and 4 move together, against 2 and 3', () => {
  expect(CYLINDERS.map((cylinder) => Math.round(pistonDrop(cylinder, 0)))).toEqual([0, 86, 86, 0]);
});

test('the camshaft turns once for two turns of the crankshaft', () => {
  expect(camshaftAngle(toRadians(720))).toBeCloseTo(toRadians(360), 9);
});

/** FIA form N-5096, p. 4: opening of the valves with a clearance of 1 mm, every 20° from the moment they open. */
const DECLARED_OPENING: Record<ValveKind, { opens: number; lifts: number[] }> = {
  inlet: { opens: 360 - 6, lifts: [2.113, 4.615, 6.846, 8.515, 9.51, 9.796, 9.367, 8.233, 6.439, 4.123, 1.622, 0] },
  exhaust: { opens: 180 - 45, lifts: [2.091, 4.614, 6.87, 8.549, 9.534, 9.792, 9.314, 8.115, 6.245, 3.865, 1.362, 0] },
};

test.each(['inlet', 'exhaust'] as const)('the %s lobe agrees with the second table of the FIA form', (kind) => {
  const { opens, lifts } = DECLARED_OPENING[kind];

  const errors = lifts.map((declared, i) => {
    const computed = Math.max(0, lobeLift(kind, 1, toRadians(opens + 20 * (i + 1))) - 1);
    return Math.abs(computed - declared);
  });

  expect(Math.max(...errors)).toBeLessThan(0.15);
});

test.each(CYLINDERS)('cylinder %s keeps its valves shut when it fires', (cylinder) => {
  const fires = [0, 540, 180, 360][cylinder - 1] ?? NaN;

  expect(valveLift('inlet', cylinder, toRadians(fires))).toBe(0);
  expect(valveLift('exhaust', cylinder, toRadians(fires))).toBe(0);
});
