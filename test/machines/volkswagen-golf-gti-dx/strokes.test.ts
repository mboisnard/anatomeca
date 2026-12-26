import { expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { pistonPinHeight, valveLift } from '../../../src/machines/volkswagen-golf-gti-dx/motion.ts';
import { strokeAt } from '../../../src/machines/volkswagen-golf-gti-dx/strokes.ts';

const CYLINDERS = [1, 2, 3, 4];
const EVERY_10_DEGREES = Array.from({ length: 72 }, (_, i) => toRadians(i * 10 + 5));
const MIDDLE_OF_STROKES = [90, 270, 450, 630].map(toRadians);

test('the four cylinders are never on the same stroke', () => {
  for (const driveAngle of EVERY_10_DEGREES) {
    expect(new Set(CYLINDERS.map((cylinder) => strokeAt(cylinder, driveAngle))).size).toBe(4);
  }
});

test('pistons go down on intake and power, up on compression and exhaust', () => {
  for (const driveAngle of EVERY_10_DEGREES) {
    for (const cylinder of CYLINDERS) {
      const climbs = pistonPinHeight(cylinder, driveAngle + 0.01) > pistonPinHeight(cylinder, driveAngle);

      expect(climbs).toBe(['compression', 'exhaust'].includes(strokeAt(cylinder, driveAngle)));
    }
  }
});

test('in the middle of a stroke, only the valve of that stroke is open', () => {
  for (const driveAngle of MIDDLE_OF_STROKES) {
    for (const cylinder of CYLINDERS) {
      const stroke = strokeAt(cylinder, driveAngle);

      expect(valveLift('inlet', cylinder, driveAngle) > 0).toBe(stroke === 'intake');
      expect(valveLift('exhaust', cylinder, driveAngle) > 0).toBe(stroke === 'exhaust');
    }
  }
});

test('cylinder 1 pushes during the first half turn', () => {
  expect(strokeAt(1, toRadians(90))).toBe('power');
});
