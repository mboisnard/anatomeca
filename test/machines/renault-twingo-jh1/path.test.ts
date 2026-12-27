import { describe, expect, test } from 'vitest';
import { engage, settle, turnBy } from '../../../src/core/selector.ts';
import { GEARS } from '../../../src/machines/renault-twingo-jh1/gears.ts';
import { selector } from '../../../src/machines/renault-twingo-jh1/motion.ts';
import { pathAt } from '../../../src/machines/renault-twingo-jh1/path.ts';
import { SHIFT_ANGLE } from '../../../src/machines/renault-twingo-jh1/shift.ts';

const DRIVING = GEARS.filter((gear) => gear !== 'neutral');

/** Which wheels the torque goes through, whatever stands around them. */
function wheelsAt(progress: number, from: string, to = from): readonly string[] {
  const start = settle(selector, 0, from);
  const selection = from === to ? start : turnBy(selector, engage(start, to), progress * SHIFT_ANGLE);
  return pathAt({ driveAngle: 0, selection }).filter((part) => /^[a-z]+-(primary|secondary|idler)$/.test(part));
}

test.each([
  ['neutral', []],
  ['first', ['first-primary', 'first-secondary']],
  ['second', ['second-primary', 'second-secondary']],
  ['third', ['third-primary', 'third-secondary']],
  ['fourth', ['fourth-primary', 'fourth-secondary']],
  ['fifth', ['fifth-primary', 'fifth-secondary']],
  ['reverse', ['reverse-primary', 'reverse-idler']],
] as const)('in %s, the torque only goes through the wheels of that gear', (gear, wheels) => {
  expect(wheelsAt(1, gear)).toEqual(wheels);
});

describe.each(DRIVING)('on the way out of %s', (from) => {
  test('the torque leaves the old wheels when the clutch opens, and takes the new ones when it closes', () => {
    const to = from === 'fifth' ? 'fourth' : 'fifth';

    expect(wheelsAt(0.05, from, to)).toEqual(wheelsAt(1, from));
    expect(wheelsAt(0.5, from, to)).toEqual([]);
    expect(wheelsAt(0.9, from, to)).toEqual(wheelsAt(1, to));
  });
});
