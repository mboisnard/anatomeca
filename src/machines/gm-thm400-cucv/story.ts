import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import type { Gear } from './gears.ts';
import { controls, governor, sets } from './layout.ts';
import { converterOil } from './oil.ts';
import type { PartId } from './parts.ts';
import { pathIn } from './path.ts';
import { along } from './section.ts';
import { SHIFT_ANGLE } from './shift.ts';

const TURN = 2 * Math.PI;
const PATENT = 'us-patent-3321056';
const CLUTCHES = cite(PATENT, 'col. 5');
const CONVERTER = cite('us-army-tm-9-8000', 'p. 21-15 to 21-17');
const SIMPSON = cite('us-army-tm-9-8000', 'p. 23-8 to 23-11');
const ONE_WAY = cite('us-army-tm-9-8000', 'p. 23-5');
const RATIOS = cite('us-army-tm-9-2320-280-34', 'p. 1-4');
/** Long enough to see the new gear at work after the change. */
const CHANGE = [0, SHIFT_ANGLE + TURN] as const;

const WHEELS = ['sun-gear', 'front-planet', 'reaction-carrier', 'rear-planet', 'rear-ring', 'output-carrier'] as const;

function staysIn(gear: Gear): readonly [Gear, Gear] {
  return [gear, gear];
}

/** On the axis of the shafts, from the left of the truck. */
function near(x: number, radius: number, from: Look['from']): Look {
  return { center: [x, 0, 0], radius, from };
}

export const story: Story<PartId> = [
  {
    id: 'path',
    span: [0, 2 * TURN],
    settings: staysIn('third'),
    parts: pathIn('third'),
    citations: [cite(PATENT, 'fig. 1a'), CLUTCHES],
  },
  {
    id: 'oil-drive',
    span: [0, 3 * TURN],
    settings: staysIn('first'),
    parts: ['converter-pump', 'turbine', 'stator', 'turbine-shaft'],
    sawn: ['converter-pump', 'turbine', 'stator'],
    flows: converterOil,
    look: near(along(470), 160, [-0.12, 0.22, 1]),
    citations: [CONVERTER, cite(PATENT, 'col. 3 and 4')],
  },
  {
    id: 'stator',
    span: [0, 3 * TURN],
    settings: staysIn('first'),
    parts: ['stator', 'stator-shaft', 'turbine-shaft'],
    flows: converterOil,
    look: near(along(490), 120, [-0.9, 0.35, 1]),
    citations: [CONVERTER, RATIOS],
  },
  {
    id: 'three-members',
    span: [0, 4 * TURN],
    settings: staysIn('second'),
    parts: ['sun-gear', 'rear-planet', 'rear-ring', 'output-carrier'],
    sawn: ['rear-ring', 'output-carrier'],
    look: near(sets.rear, 80, [-0.6, 0.35, 1]),
    citations: [SIMPSON, CLUTCHES],
  },
  {
    id: 'plates',
    span: CHANGE,
    settings: ['neutral', 'first'],
    parts: ['forward-piston', 'forward-steel-plate', 'forward-waved-plate', 'forward-faced-plate', 'forward-hub', 'main-shaft'],
    look: near(along(1530), 85, [-0.3, 0.4, 1]),
    citations: [CLUTCHES, cite('us-army-tm-9-2320-289-34', 'p. 5-82 to 5-91')],
  },
  {
    id: 'first',
    span: [0, 4 * TURN],
    settings: staysIn('first'),
    parts: [...WHEELS, 'low-rollers', 'centre-support', 'main-shaft'],
    sawn: ['centre-support', 'reaction-carrier', 'output-carrier', 'rear-ring'],
    look: near(along(2700), 100, [-0.5, 0.35, 1]),
    citations: [CLUTCHES, ONE_WAY, RATIOS],
  },
  {
    id: 'second',
    span: CHANGE,
    settings: ['first', 'second'],
    parts: [
      'intermediate-faced-plate',
      'intermediate-steel-plate',
      'intermediate-waved-plate',
      'intermediate-piston',
      'intermediate-race',
      'intermediate-rollers',
      'direct-housing',
      'sun-shaft',
      'sun-gear',
    ],
    sawn: [
      'intermediate-faced-plate',
      'intermediate-steel-plate',
      'intermediate-waved-plate',
      'intermediate-piston',
      'intermediate-race',
      'direct-housing',
    ],
    look: near(along(2300), 110, [0.5, 0.35, 1]),
    citations: [CLUTCHES, RATIOS],
  },
  {
    id: 'third',
    span: CHANGE,
    settings: ['second', 'third'],
    parts: [
      'direct-hub',
      'direct-faced-plate',
      'direct-steel-plate',
      'direct-piston',
      'sun-shaft',
      'main-shaft',
      ...WHEELS,
    ],
    sawn: [
      'direct-hub',
      'direct-faced-plate',
      'direct-steel-plate',
      'direct-piston',
      'reaction-carrier',
      'output-carrier',
      'rear-ring',
    ],
    look: near(along(2350), 135, [-0.45, 0.35, 1]),
    citations: [CLUTCHES, RATIOS],
  },
  {
    id: 'reverse',
    span: CHANGE,
    settings: ['neutral', 'reverse'],
    parts: [
      'sun-shaft',
      'sun-gear',
      'front-planet',
      'reaction-carrier',
      'rear-band',
      'rear-servo',
      'output-carrier',
      'output-shaft',
    ],
    look: near(along(2750), 125, [-0.7, 0.35, -1]),
    citations: [cite(PATENT, 'col. 6'), cite('us-army-tm-9-8000', 'p. 23-4'), RATIOS],
  },
  {
    id: 'who-decides',
    span: CHANGE,
    settings: ['first', 'second'],
    parts: ['governor', 'output-shaft', 'first-second-valve', 'second-third-valve', 'valve-spring', 'modulator'],
    look: {
      center: [(governor.x + controls.modulator.x) / 2 - 5, -75, -30],
      radius: 215,
      from: [0.55, 0.35, -1],
    },
    citations: [cite(PATENT, 'col. 7 to 9, 14 and 15'), cite('us-army-tm-9-2320-289-20', 'p. 1-12')],
  },
];
