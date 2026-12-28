import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import {
  BANKS,
  bankPlacement,
  camshaft,
  camshaftHeight,
  cylinderPosition,
  inBank,
  journalPositions,
  onStem,
  ROWS,
  VALVE_KINDS,
} from '../../../src/machines/ferrari-308-quattrovalvole/layout.ts';
import { drives, timingGears } from '../../../src/machines/ferrari-308-quattrovalvole/timing-drive.ts';
import { toMatrix } from '../../../src/viewer/placement.ts';

test('two cylinders share a journal, the right one on the side of the belts', () => {
  for (const [i, x] of journalPositions.entries()) {
    const [right = NaN, left = NaN] = [ROWS.right[i], ROWS.left[i]];

    expect((cylinderPosition(right) + cylinderPosition(left)) / 2).toBeCloseTo(x, 9);
  }
  expect(cylinderPosition(1)).toBeLessThan(cylinderPosition(8));
});

/** On the drawing of p. 65 of the American manual, at the scale of its two shafts. */
test('the camshafts stand where the manual draws them', () => {
  expect(camshaft('inlet', 'left').map(Math.round)).toEqual([10, 265, 201]);
  expect(camshaft('exhaust', 'left').map(Math.round)).toEqual([10, 193, 273]);
  expect(camshaft('inlet', 'right').map(Math.round)).toEqual([-10, 265, -201]);
});

test('both camshafts of a bank are as high above the head', () => {
  for (const kind of VALVE_KINDS) expect(onStem(kind, 0)[0]).toBeCloseTo(camshaftHeight, 9);
});

test.each(BANKS)('a part drawn upright lands on the %s bank, its outside facing out', (bank) => {
  const side = bank === 'left' ? 1 : -1;
  const placed = new Vector3(12, 200, 50).applyMatrix4(toMatrix(bankPlacement(bank)));
  const [x, y, z] = inBank(bank, [side * (12 + 10.44), 200, 50]);

  expect(placed.x).toBeCloseTo(x, 9);
  expect(placed.y).toBeCloseTo(y, 9);
  expect(placed.z).toBeCloseTo(z, 9);
});

describe('the drive of the camshafts', () => {
  test.each(BANKS)('the belt of the %s bank is taut, with its tensioner where the manual draws it', (bank) => {
    const { belt, tensioner } = drives[bank];

    expect(belt.length).toBeCloseTo(96 * 9.525, 6);
    expect(Math.abs(tensioner[2] - (bank === 'left' ? 186 : -144))).toBeLessThan(8);
  });

  test('its gears have teeth of one size', () => {
    const { crankshaft, shaft } = timingGears;

    expect(crankshaft.radius / crankshaft.teeth).toBeCloseTo(shaft.radius / shaft.teeth, 9);
  });
});
