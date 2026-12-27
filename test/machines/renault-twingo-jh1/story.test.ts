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
test('the wheels that the scenario asks for in neutral turn, while the car stands still', () => {
  const { answers = [] } = story.find(({ id }) => id === 'always-in-mesh') ?? {};
  const free = Object.keys(parts).filter((part) => /^(first|second|third|fourth|fifth)-secondary$/.test(part));

  expect(answers).toEqual(free.filter((part) => part !== 'fifth-secondary'));
  for (const wheel of answers) expect(wheel).toSatisfy(turnsInNeutral);
  for (const part of CAR) expect(part).not.toSatisfy(turnsInNeutral);
});
