import { afterEach, beforeEach, expect, test } from 'vitest';
import { copiesBetweenMachines } from './copies.ts';
import { Repository } from './repository.ts';

/**
 * Written before this test. Most of them wire the values of a piston engine to a mechanism that is already shared.
 * This list only gets shorter: a name leaves it once its function is shared, and none is added.
 */
const STILL_COPIED = [
  'alternatorAngle',
  'at',
  'bankLean',
  'bankOf',
  'beltLink',
  'book',
  'camshaftAngle',
  'connectingRod',
  'coolantPumpAngle',
  'cylinderAngle',
  'exhaustValve',
  'gearOf',
  'inBank',
  'inletValve',
  'isGear',
  'lobeLift',
  'measured',
  'pistonPin',
  'pistonPinDistance',
  'pistonPinHeight',
  'pistonRings',
  'shaftBearing',
  'shiftOf',
  'sideOf',
  'size',
  'staysIn',
  'stemAngle',
  'tappetTravel',
  'terminalAngle',
  'towerAngle',
  'vBeltTravel',
  'valveLift',
  'valveTrain',
  'waterPumpBelt',
];

let repository: Repository;

beforeEach(() => {
  repository = new Repository();
});

afterEach(() => {
  repository.remove();
});

test('no function is written the same way in two machines', () => {
  expect(copiesBetweenMachines('.')).toEqual(STILL_COPIED);
});

test('a copy is found under another name, with other comments and another layout', () => {
  repository.write('src/machines/one/pose.ts', 'export function half(length: number): number {\n  return length / 2;\n}\n');
  repository.write('src/machines/two/pose.ts', '/** Of it. */\nfunction middle(length: number): number { return length / 2; }\n');

  expect(copiesBetweenMachines(repository.path)).toEqual([...STILL_COPIED, 'half', 'middle'].sort());
});

test('a function that a machine writes twice for itself is its own affair', () => {
  for (const file of ['pose', 'layout']) {
    repository.write(`src/machines/one/${file}.ts`, 'function half(length: number): number {\n  return length / 2;\n}\n');
  }

  expect(copiesBetweenMachines(repository.path)).toEqual(STILL_COPIED);
});
