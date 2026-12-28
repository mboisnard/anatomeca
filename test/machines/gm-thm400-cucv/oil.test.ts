import { expect, test } from 'vitest';
import type { Gear } from '../../../src/machines/gm-thm400-cucv/gears.ts';
import { converterOil } from '../../../src/machines/gm-thm400-cucv/oil.ts';
import { inGear, passages } from './drawn.ts';

const CONVERTER = ['converter-cover', 'converter-pump', 'turbine', 'stator', 'stator-shaft', 'turbine-shaft'] as const;

test.each([['first', 0], ['first', 1], ['third', 2.5]] satisfies [Gear, number][])(
  'the oil stays between the blades, in %s with the engine at %d radians',
  (gear, driveAngle) => {
    expect(passages.crossed(converterOil, CONVERTER, inGear(gear, driveAngle))).toEqual([]);
  },
);
