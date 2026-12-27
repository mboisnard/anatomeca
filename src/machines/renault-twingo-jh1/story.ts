import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { facts } from './facts.ts';
import type { Gear } from './gears.ts';
import { axes } from './layout.ts';
import type { PartId } from './parts.ts';
import { pathIn } from './path.ts';
import { SHIFT_ANGLE } from './shift.ts';

const TURN = 2 * Math.PI;
const CONSTANT_MESH = cite('us-army-tm-9-8000', 'p. 22-6');
const RATIOS = cite('renault-jh-manual', 'p. 21-4');
/** Long enough to see the new gear at work after the change. */
const CHANGE = [0, SHIFT_ANGLE + TURN] as const;

const PRIMARY_WHEELS = ['first-primary', 'second-primary', 'third-primary', 'fourth-primary'] as const;
/** Those of the secondary shaft. That of the fifth gear stands still when the car does. */
const FREE_WHEELS = [
  'first-secondary',
  'second-secondary',
  'third-secondary',
  'fourth-secondary',
] as const;
const SLEEVES = ['first-second-sleeve', 'third-fourth-sleeve', 'fifth-sleeve'] as const;
const FORKS = ['first-second-fork', 'third-fourth-fork', 'fifth-fork'] as const;
const SHAFTS = ['primary-shaft', 'secondary-shaft'] as const;

function staysIn(gear: Gear): readonly [Gear, Gear] {
  return [gear, gear];
}

/** On a hub of the secondary shaft, from the back of the car. */
function near(hub: number, radius: number, from: Look['from']): Look {
  const [, y, z] = axes.secondary;
  return { center: [hub, y, z], radius, from };
}

export const story: Story<PartId> = [
  {
    id: 'path',
    span: [0, 2 * TURN],
    settings: staysIn('third'),
    parts: pathIn('third'),
    citations: [cite('renault-jh-manual', 'p. 21-1'), CONSTANT_MESH],
  },
  {
    id: 'always-in-mesh',
    span: [0, 2 * TURN],
    settings: staysIn('neutral'),
    parts: [...SHAFTS, ...PRIMARY_WHEELS, ...FREE_WHEELS, 'fifth-primary', 'fifth-secondary'],
    answers: FREE_WHEELS,
    look: { center: [-40, -25, 25], radius: 160, from: [-0.3, 0.5, 1] },
    citations: [CONSTANT_MESH, cite('renault-jh-manual', 'p. 21-12')],
  },
  {
    id: 'first',
    span: CHANGE,
    settings: ['neutral', 'first'],
    parts: [...SHAFTS, 'first-primary', 'first-secondary', 'first-second-sleeve', 'first-second-hub'],
    look: near(facts.firstSecondHub.value + 10, 95, [-0.5, 0.6, 1]),
    citations: [CONSTANT_MESH, RATIOS, cite('us-army-tm-9-8000', 'p. 22-3')],
  },
  {
    id: 'synchroniser',
    span: CHANGE,
    settings: ['first', 'second'],
    parts: ['secondary-shaft', 'first-second-hub', 'second-secondary', 'synchro-ring', 'synchro-key'],
    answers: ['synchro-ring'],
    look: near(facts.firstSecondHub.value - 5, 62, [0.75, 0.6, 1]),
    citations: [CONSTANT_MESH, cite('us-patent-2221893', 'p. 1 and 2')],
  },
  {
    id: 'blocker',
    span: CHANGE,
    settings: ['third', 'second'],
    parts: ['first-second-hub', 'first-second-sleeve', 'synchro-ring', 'synchro-key'],
    look: near(facts.firstSecondHub.value - 5, 44, [-0.9, 0.75, 0.7]),
    citations: [cite('us-patent-2221893', 'p. 2')],
  },
  {
    id: 'forks',
    span: CHANGE,
    settings: ['second', 'third'],
    parts: [...FORKS, ...SLEEVES],
    look: { center: [-65, -45, 20], radius: 150, from: [-0.5, 0.1, -1] },
    citations: [cite('us-army-tm-9-8000', 'p. 22-2'), cite('renault-jh-manual', 'p. 21-29')],
  },
  {
    id: 'fifth',
    span: CHANGE,
    settings: ['fourth', 'fifth'],
    parts: [...SHAFTS, 'fifth-primary', 'fifth-secondary', 'fifth-sleeve', 'fifth-hub'],
    look: {
      center: [facts.fifthHub.value, axes.secondary[1] / 2, axes.secondary[2] / 2],
      radius: 85,
      from: [-1, 0.5, 0.9],
    },
    citations: [RATIOS, cite('renault-jh-manual', 'p. 21-31')],
  },
  {
    id: 'reverse',
    span: CHANGE,
    settings: ['neutral', 'reverse'],
    parts: [...SHAFTS, 'reverse-primary', 'reverse-idler', 'reverse-shaft', 'third-fourth-sleeve', 'third-fourth-hub'],
    answers: ['reverse-idler'],
    look: { center: [facts.thirdFourthHub.value, -30, 5], radius: 90, from: [-0.4, -0.15, -1] },
    citations: [cite('us-army-tm-9-8000', 'p. 22-5 and 22-6'), cite('renault-jh-manual', 'p. 21-4 and 21-12')],
  },
  {
    id: 'differential',
    span: [0, 6 * TURN],
    settings: staysIn('third'),
    parts: ['secondary-shaft', 'differential-ring', 'planet', 'cross-pin', 'left-side-gear', 'right-side-gear'],
    look: {
      center: [facts.crossPin.value - 35, axes.differential[1], axes.differential[2]],
      radius: 140,
      from: [0.6, 0.5, 1],
    },
    citations: [cite('us-army-tm-9-8000', 'p. 29-1 and 29-2'), RATIOS],
  },
];
