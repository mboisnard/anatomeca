import { describe, expect, test } from 'vitest';
import {
  aroundCylinders,
  largeCircuit,
  smallCircuit,
  throughHead,
  throughHose,
  throughRadiator,
} from '../../../src/machines/volkswagen-golf-gti-dx/coolant.ts';
import type { PartId } from '../../../src/machines/volkswagen-golf-gti-dx/parts.ts';
import { union } from '../../../src/modelling/solid.ts';
import { crossed, enclosed, placed } from './streams.ts';

const CLOSE_TO_THE_COOLANT: readonly PartId[] = [
  'block',
  'piston',
  'head-gasket',
  'cylinder-head',
  'inlet-valve',
  'exhaust-valve',
  'valve-spring',
  'tappet',
  'spark-plug',
  'ignition-leads',
  'coolant-pump',
  'coolant-pump-impeller',
  'coolant-outlet',
  'bypass-hose',
  'alternator',
  'alternator-rotor',
  'v-belt',
  'oil-filter',
  'distributor',
  'oil-sump',
];
const everywhere = [...smallCircuit, ...throughRadiator];

test.each([0, 30, 60, 90, 180])('the coolant meets no metal on its way, with the crankshaft at %s°', (degrees) => {
  expect(crossed(everywhere, CLOSE_TO_THE_COOLANT, degrees)).toEqual([]);
});

describe('the coolant', () => {
  const metal = union(...(['block', 'head-gasket', 'cylinder-head', 'coolant-pump', 'coolant-outlet', 'bypass-hose'] as const)
    .map((part) => placed(part, 0)));

  test('keeps a wall between itself and the outside, in the head and in the hose', () => {
    // Past the head, the flange and the hose are wider than the drops
    const passages = [...throughHead.slice(0, -1), ...throughHose.map((flow) => ({ ...flow, radius: 10.5 }))];

    for (const flow of passages) expect(enclosed(flow, metal)).toBeGreaterThan(0.6);
  });

  test('stays apart from the oil and from the cylinders: the jacket has a wall on both sides', () => {
    const [front, back] = aroundCylinders;

    for (const flow of [front, back]) {
      if (!flow) throw new Error('The coolant no longer goes around the cylinders');
      expect(enclosed({ ...flow, radius: 6 }, metal)).toBeGreaterThan(0.4);
    }
  });
});

test('the path changes with the thermostat: the radiator is left out while the engine is cold', () => {
  expect(smallCircuit).toEqual(expect.arrayContaining(throughHose));
  expect(largeCircuit).toEqual(expect.arrayContaining(throughRadiator));
  expect(smallCircuit.filter((flow) => throughRadiator.includes(flow))).toEqual([]);
  expect(largeCircuit.filter((flow) => throughHose.includes(flow))).toEqual([]);
});
