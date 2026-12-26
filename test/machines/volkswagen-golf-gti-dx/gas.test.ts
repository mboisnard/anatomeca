import { expect, test } from 'vitest';
import { toRadians } from '../../../src/core/angle.ts';
import { strokes } from '../../../src/machines/volkswagen-golf-gti-dx/strokes.ts';

/** In cubic centimetres. */
function volumeAt(cylinder: number, degrees: number): number {
  const fill = strokes.chambers[cylinder - 1]?.fillAt({ driveAngle: toRadians(degrees) });
  const [x = NaN, height = NaN, z = NaN] = fill?.scale ?? [];
  return (Math.PI * x * z * height) / 1000;
}

test('the gas of one cylinder sweeps a quarter of the declared 1,780.95 cc', () => {
  expect((volumeAt(1, 180) - volumeAt(1, 0)) * 4).toBeCloseTo(1780.95, 0);
});

test('two pistons rise together, and only one of them burns its mixture', () => {
  const phases = [0, 180, 360, 540].map((degrees) => (
    strokes.chambers.map(({ phaseAt }) => phaseAt({ driveAngle: toRadians(degrees + 1) }))));

  expect(volumeAt(1, 300)).toBeCloseTo(volumeAt(4, 300), 9);
  expect(phases.map((row) => row.indexOf('power') + 1)).toEqual([1, 3, 4, 2]);
  expect(phases.map((row) => row.filter((phase) => phase === 'power').length)).toEqual([1, 1, 1, 1]);
});
