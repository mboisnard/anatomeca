import { expect, test } from 'vitest';
import { facts } from '../../../src/machines/volkswagen-golf-gti-dx/facts.ts';
import { CYLINDERS } from '../../../src/machines/volkswagen-golf-gti-dx/layout.ts';
import { VALVE_KINDS } from '../../../src/machines/volkswagen-golf-gti-dx/motion.ts';
import { HEAD_BACK, portCenter } from '../../../src/machines/volkswagen-golf-gti-dx/passages.ts';
import {
  blockCoolantSpaces,
  headCoolantSpaces,
} from '../../../src/machines/volkswagen-golf-gti-dx/shapes/coolant-spaces.ts';
import {
  blockOilDrillings,
  headOilDrillings,
} from '../../../src/machines/volkswagen-golf-gti-dx/shapes/oil-drillings.ts';
import { boxBetween, union } from '../../../src/modelling/solid.ts';
import { placed } from './streams.ts';

const PORTS = {
  inlet: [facts.inletPortWidth.value, facts.inletPortHeight.value],
  exhaust: [facts.exhaustPortWidth.value, facts.exhaustPortHeight.value],
} as const;
const everyPort = CYLINDERS.flatMap((cylinder) => VALVE_KINDS.map((kind) => [kind, cylinder] as const));

test.each(everyPort)('the %s port of cylinder %i opens under its manifold, at its real size', (kind, cylinder) => {
  const [width, height] = PORTS[kind];
  const { x, y } = portCenter(kind, cylinder);
  const [across, up, depth] = [width / 2 + 3, height / 2 + 3, 0.5];
  const around = boxBetween([x - across, y - up, HEAD_BACK], [x + across, y + up, HEAD_BACK + depth]);

  const opening = around.subtract(placed('cylinder-head', 0)).volume() / depth;

  // Its short sides are half circles
  const expected = width * (height - width) + Math.PI * (width / 2) ** 2;
  expect(opening / expected).toBeGreaterThan(0.95);
  expect(opening / expected).toBeLessThan(1.05);
});

test.each([
  ['block', blockOilDrillings, blockCoolantSpaces],
  ['cylinder head', headOilDrillings, headCoolantSpaces],
])('no bore of the %s lets the oil into the coolant', (_, oil, coolant) => {
  expect(union(...oil()).intersect(union(...coolant())).volume()).toBeCloseTo(0);
});
