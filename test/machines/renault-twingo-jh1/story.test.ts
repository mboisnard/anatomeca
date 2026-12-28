import { expect, test } from 'vitest';
import { settle } from '../../../src/core/selector.ts';
import { selector } from '../../../src/machines/renault-twingo-jh1/motion.ts';
import { parts, type PartId } from '../../../src/machines/renault-twingo-jh1/parts.ts';
import { pose } from '../../../src/machines/renault-twingo-jh1/pose.ts';
import { story } from '../../../src/machines/renault-twingo-jh1/story.ts';

const CAR = ['secondary-shaft', 'fifth-primary', 'fifth-secondary', 'differential-ring'] as const;

function turnsInNeutral(part: PartId): boolean {
  const [before, after] = [0, 1].map((driveAngle) => (
    JSON.stringify(pose({ driveAngle, selection: settle(selector, driveAngle, 'neutral') })[part])));
  return before !== after;
}

/** The fifth free wheel is the exception: its teeth follow the secondary shaft, which stands still with the car. */
test('the free wheels that the scenario shows in neutral turn, while the car stands still', () => {
  const { parts: shown = [] } = story.find(({ id }) => id === 'always-in-mesh') ?? {};
  const free = Object.keys(parts).filter((part) => /^(first|second|third|fourth)-secondary$/.test(part));

  expect(free).toHaveLength(4);
  expect(shown).toEqual(expect.arrayContaining(free));
  for (const wheel of free) expect(wheel).toSatisfy(turnsInNeutral);
  for (const part of CAR) expect(part).not.toSatisfy(turnsInNeutral);
});
