import { describe, expect, test } from 'vitest';
import type { PartId } from '../../../src/machines/gm-thm400-cucv/parts.ts';
import { pose } from '../../../src/machines/gm-thm400-cucv/pose.ts';
import { shapes } from '../../../src/machines/gm-thm400-cucv/shapes/index.ts';
import { panBolts } from '../../../src/machines/gm-thm400-cucv/shapes/pan.ts';
import { clashWhenTurned, gapBetween, inGear } from './drawn.ts';

/** Two round parts of flat faces never touch all around: this much is still a contact. */
const CONTACT = 0.45;

const RESTS_ON: readonly (readonly [PartId, PartId])[] = [
  ['converter-cover', 'converter-pump'],
  ['pump-body', 'pump-cover'],
  ['pump-cover', 'case'],
  ['pump-bolts', 'pump-body'],
  ['stator-shaft', 'pump-cover'],
  ['centre-support', 'case'],
  ['case-rings', 'case'],
  ['case-rings', 'backing-plate'],
  ['case-rings', 'centre-support'],
  ['rear-band', 'case'],
  ['valve-body', 'case'],
  ['oil-filter', 'case'],
  ['oil-filter', 'valve-body'],
  ['governor-cover', 'case'],
  ['servo-cover', 'case'],
  ['modulator', 'case'],
  ['oil-pan', 'case'],
  ['bell-cover', 'case'],
];

test.each(RESTS_ON)('the %s rests on the %s', (part, support) => {
  expect(gapBetween(part, support)).toBeLessThan(CONTACT);
});

/** Each one turns in a bush, on a ring or on rollers. */
const TURNS_IN: readonly (readonly [PartId, PartId])[] = [
  ['converter-pump', 'pump-body'],
  ['turbine-shaft', 'stator-shaft'],
  ['stator', 'stator-shaft'],
  ['forward-housing', 'pump-cover'],
  ['main-shaft', 'sun-shaft'],
  ['sun-shaft', 'centre-support'],
  ['direct-housing', 'centre-support'],
  ['reaction-carrier', 'centre-support'],
  ['intermediate-rollers', 'intermediate-race'],
  ['intermediate-rollers', 'direct-housing'],
  ['low-rollers', 'centre-support'],
  ['low-rollers', 'reaction-carrier'],
  ['rear-ring', 'output-shaft'],
  ['output-shaft', 'case'],
  ['governor', 'case'],
  ['rear-servo', 'case'],
];

test.each(TURNS_IN)('the %s is carried by the %s', (part, support) => {
  expect(gapBetween(part, support)).toBeLessThan(CONTACT);
});

/** Splines, tongues in slots, teeth in teeth: one cannot turn without the other. */
const DRIVES: readonly (readonly [PartId, PartId, degrees: number])[] = [
  ['turbine', 'turbine-shaft', 3],
  ['turbine-shaft', 'forward-housing', 3],
  ['forward-housing', 'direct-hub', 5],
  ['forward-housing', 'forward-steel-plate', 5],
  ['forward-housing', 'forward-waved-plate', 5],
  ['forward-hub', 'forward-faced-plate', 3],
  ['forward-hub', 'main-shaft', 4],
  ['main-shaft', 'rear-ring', 4],
  ['direct-hub', 'direct-faced-plate', 3],
  ['direct-housing', 'direct-steel-plate', 5],
  ['direct-housing', 'sun-shaft', 4],
  ['sun-shaft', 'sun-gear', 4],
  ['sun-gear', 'front-planet', 4],
  ['sun-gear', 'rear-planet', 4],
  ['front-planet', 'output-carrier', 2],
  ['rear-planet', 'rear-ring', 2],
  ['output-carrier', 'output-shaft', 3],
  ['intermediate-race', 'intermediate-faced-plate', 3],
  ['case', 'intermediate-steel-plate', 5],
  ['case', 'intermediate-waved-plate', 5],
  ['case', 'backing-plate', 5],
  ['case', 'centre-support', 5],
  ['converter-pump', 'pump-drive-gear', 12],
];

test.each(DRIVES)('the %s and the %s cannot turn without each other', (part, other, degrees) => {
  for (const way of [-1, 1]) expect(clashWhenTurned(part, other, way * degrees)).toBeGreaterThan(20);
});

describe('a clutch', () => {
  test.each([
    ['forward-piston', 'forward-waved-plate', 'first'],
    ['direct-piston', 'direct-steel-plate', 'third'],
    ['intermediate-piston', 'intermediate-waved-plate', 'second'],
  ] as const)('the %s only touches the %s once its gear is in', (piston, plate, gear) => {
    expect(gapBetween(piston, plate, 'neutral')).toBeGreaterThan(0.1);
    expect(gapBetween(piston, plate, gear)).toBeLessThan(0.05);
  });

  test('squeezes all its plates, from the piston to the stop', () => {
    expect(gapBetween('forward-waved-plate', 'forward-faced-plate', 'first')).toBeLessThan(0.05);
    expect(gapBetween('forward-faced-plate', 'forward-steel-plate', 'first')).toBeLessThan(0.05);
    expect(gapBetween('forward-faced-plate', 'direct-hub', 'first')).toBeLessThan(0.1);
    expect(gapBetween('forward-faced-plate', 'forward-steel-plate', 'neutral')).toBeGreaterThan(0.1);
  });
});

test('the rear band only squeezes its drum in reverse, pushed by its piston', () => {
  expect(gapBetween('rear-band', 'reaction-carrier', 'first')).toBeGreaterThan(0.5);
  expect(gapBetween('rear-band', 'reaction-carrier', 'reverse')).toBeLessThan(0.2);
  expect(gapBetween('rear-band', 'rear-servo', 'reverse')).toBeLessThan(0.2);
});

describe('the bolts that the Army counts', () => {
  test('six hold the pump in the case', () => {
    expect(shapes['pump-bolts']().decompose()).toHaveLength(6);
  });

  test('thirteen hold the oil pan, none against another', () => {
    const bolts = panBolts();
    const apart = bolts.flatMap((bolt, i) => bolts.slice(i + 1).map(({ x, z }) => Math.hypot(x - bolt.x, z - bolt.z)));
    expect(bolts).toHaveLength(13);
    expect(Math.min(...apart)).toBeGreaterThan(30);
  });
});

test('the direct clutch leaves two places without a spring, opposite each other', () => {
  const angles = [pose(inGear('neutral'))['direct-spring'] ?? []].flat().map(({ rotation }) => rotation?.angle ?? 0);
  const place = Math.PI / 8;
  const gaps = angles.map((angle, i) => ((angles[i + 1] ?? (angles[0] ?? 0) + 2 * Math.PI) - angle) / place);
  expect(angles).toHaveLength(14);
  expect(gaps.map((gap) => Math.round(gap))).toEqual([1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 1, 1, 1, 2]);
});
