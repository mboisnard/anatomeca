import { expect, test } from 'vitest';
import { toDegrees, toRadians } from '../../../src/core/angle.ts';
import type { Placement } from '../../../src/core/machine.ts';
import type { Vector } from '../../../src/core/vector.ts';
import { facts } from '../../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import {
  alternatorAngle,
  camshaftAngle,
  coolantPumpAngle,
  CYCLE,
  lobeLift,
  pistonPinHeight,
  rotorAngle,
  terminalAngle,
  valveLift,
  type ValveKind,
} from '../../../src/machines/volkswagen-golf-gti-dx/motion.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { pose } from '../../../src/machines/volkswagen-golf-gti-dx/pose.ts';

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

/** 127 mm on the crankshaft, 63.5 mm on the alternator, 127 mm on the pump: worked out by hand. */
test('the V-belt turns the alternator twice as fast as the crankshaft, and the coolant pump as fast', () => {
  expect(alternatorAngle(toRadians(90))).toBeCloseTo(toRadians(180), 9);
  expect(coolantPumpAngle(toRadians(90))).toBeCloseTo(toRadians(90), 9);
});

function placementsAt(part: PartId, driveAngle: number): readonly Placement[] {
  return [pose({ driveAngle })[part] ?? []].flat();
}

/** Where a point of the belt, in the plane of the pulleys, goes if it is glued to a part that turns around x. */
function carriedBy(part: PartId, [, y, z]: Vector, from: number, to: number): [y: number, z: number] {
  const [[before], [after]] = [placementsAt(part, from), placementsAt(part, to)];
  const turn = (after?.rotation?.angle ?? NaN) - (before?.rotation?.angle ?? NaN);
  const [, centerY, centerZ] = before?.position ?? [0, 0, 0];
  const [up, front] = [y - centerY, z - centerZ];
  return [
    centerY + up * Math.cos(turn) - front * Math.sin(turn),
    centerZ + up * Math.sin(turn) + front * Math.cos(turn),
  ];
}

test.each([
  ['crankshaft-pulley', facts.crankshaftPulleyDiameter.value],
  ['alternator-rotor', facts.alternatorPulleyDiameter.value],
  ['coolant-pump-impeller', facts.coolantPumpPulleyDiameter.value],
] as const)('the V-belt does not slip on the %s', (part, diameter) => {
  const [from, to] = [1, 1.02];
  const [center] = placementsAt(part, from);
  const [, centerY, centerZ] = center?.position ?? [0, 0, 0];
  const links = placementsAt('v-belt', from).map(({ position = [0, 0, 0] }, i) => ({ i, position }));
  const moved = placementsAt('v-belt', to);
  function touches([, y, z]: Vector): boolean {
    return Math.abs(Math.hypot(y - centerY, z - centerZ) - diameter / 2) < 1e-6;
  }

  const slips = links
    .filter(({ i, position }) => touches(position) && touches(moved[i]?.position ?? [0, 0, 0]))
    .map(({ i, position }) => {
      const [y, z] = carriedBy(part, position, from, to);
      const [, linkY, linkZ] = moved[i]?.position ?? [0, 0, 0];
      return Math.hypot(linkY - y, linkZ - z);
    });

  expect(slips.length).toBeGreaterThan(3);
  expect(Math.max(...slips)).toBeLessThan(1e-6);
});

test('what the V-belt drives is back in place after a cycle, so that the motion never jumps', () => {
  const turns = [alternatorAngle(CYCLE), coolantPumpAngle(CYCLE)].map((angle) => angle / toRadians(360));

  expect(turns).toEqual([4, 2]);
});

test('the rotor passes a terminal at each quarter turn, in the firing order', () => {
  const passed = [1, 3, 4, 2].map((cylinder) => toDegrees(terminalAngle(1) - terminalAngle(cylinder)));

  expect(passed.map(Math.round)).toEqual([0, 90, 180, 270]);
});

test('the rotor is back on the first terminal when the first cylinder fires again', () => {
  expect(toDegrees(rotorAngle(0) - rotorAngle(CYCLE))).toBeCloseTo(360);
});
