import { describe, expect, test } from 'vitest';
import { engage, settle, turnBy } from '../../../src/core/selector.ts';
import { GEARS, type Gear } from '../../../src/machines/gm-thm400-cucv/gears.ts';
import { selector } from '../../../src/machines/gm-thm400-cucv/motion.ts';
import type { PartId } from '../../../src/machines/gm-thm400-cucv/parts.ts';
import { pathAt, pathIn } from '../../../src/machines/gm-thm400-cucv/path.ts';
import { SHIFT_ANGLE } from '../../../src/machines/gm-thm400-cucv/shift.ts';
import { gapBetween } from './drawn.ts';

const LEANS_ON = {
  neutral: [],
  first: ['low-rollers', 'centre-support'],
  second: ['intermediate-rollers', 'intermediate-race'],
  third: [],
  reverse: ['rear-band'],
} as const satisfies Record<Gear, readonly PartId[]>;
const HOLDS = ['low-rollers', 'centre-support', 'intermediate-rollers', 'intermediate-race', 'rear-band'] as const;

function pathDuring(from: Gear, to: Gear, progress: number): readonly PartId[] {
  const selection = turnBy(selector, engage(settle(selector, 0, from), to), progress * SHIFT_ANGLE);
  return pathAt({ driveAngle: progress * SHIFT_ANGLE, selection });
}

test.each(GEARS)('in %s, the torque only leans on what the clutch chart of the patent holds', (gear) => {
  expect(HOLDS.filter((part) => pathIn(gear).includes(part)).toSorted()).toEqual([...LEANS_ON[gear]].toSorted());
});

test.each(GEARS)('in %s, every part of the path touches another one', (gear) => {
  const path = pathIn(gear);
  const alone = path.filter((part) => !path.some((other) => other !== part && gapBetween(part, other, gear) < 0.5));

  expect(alone).toEqual([]);
});

test('the torque reaches the output in every gear but neutral', () => {
  expect(GEARS.filter((gear) => pathIn(gear).includes('output-shaft'))).toEqual(['first', 'second', 'third', 'reverse']);
});

describe('during a change', () => {
  test('from first to second, the torque goes from one path to the other without a break', () => {
    const paths = [0, 0.1, 0.3, 0.6, 1].map((progress) => pathDuring('first', 'second', progress));

    for (const path of paths) expect([pathIn('first'), pathIn('second')]).toContain(path);
    expect(paths.at(0)).toBe(pathIn('first'));
    expect(paths.at(-1)).toBe(pathIn('second'));
  });

  test('into reverse, nothing pulls while the truck comes to a stop', () => {
    expect(pathDuring('first', 'reverse', 0.2)).toBe(pathIn('neutral'));
    expect(pathDuring('first', 'reverse', 1)).toBe(pathIn('reverse'));
  });
});
