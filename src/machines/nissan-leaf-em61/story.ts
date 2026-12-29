import type { Look, Story } from '../../core/story.ts';
import { cite } from '../../sources.ts';
import { coolantWay } from './coolant.ts';
import { currents } from './field.ts';
import { axes } from './layout.ts';
import type { Situation } from './motion.ts';
import type { PartId } from './parts.ts';
import { COILS, MAGNETS, pathAt, REDUCTION } from './path.ts';
import { along } from './section.ts';

const TURN = 2 * Math.PI;
/** One pair of poles goes by: the three currents go through one period. */
const PERIOD = TURN / 4;
const FIELD = cite('doe-electrical-science-4', 'module 12, p. 1 to 4');
const SYNCHRONOUS = cite('doe-electrical-science-4', 'module 12, p. 12 and 13');
const WINDING = cite('mcmaster-traction-machines', 'p. 54 and 64');
const INVERTER = cite('mcmaster-traction-machines', 'p. 77');
const GEARS = cite('ornl-gearing-2013', 'p. 10');
const TEETH = cite('ornl-benchmarking-2012', 'slide 23');
const ROTOR = ['rotor-core', ...MAGNETS, 'motor-shaft'] as const;

function staysIn(situation: Situation): readonly [Situation, Situation] {
  return [situation, situation];
}

/** Along the shaft of the motor, from the side of the reducer. */
const FROM_THE_END: Look = { center: [along.stator[1], 0, 0], radius: 112, from: [1, 0.1, 0.16] };
const [, AXLE_Y, AXLE_Z] = axes.axle;

export const story: Story<PartId> = [
  {
    id: 'path',
    span: [0, 2 * TURN],
    settings: staysIn('straight'),
    parts: pathAt(),
    look: { center: [60, -10, -70], radius: 285, from: [0.45, 0.6, 1] },
    citations: [cite('ornl-benchmarking-2012', 'slides 21 to 23'), GEARS],
  },
  {
    id: 'currents',
    span: [0, PERIOD],
    settings: staysIn('straight'),
    parts: COILS,
    flows: currents,
    look: { center: [5, 0, 0], radius: 150, from: [1, 0.55, 0.75] },
    citations: [FIELD, WINDING],
  },
  {
    id: 'field',
    span: [0, PERIOD],
    settings: staysIn('straight'),
    parts: ['stator-core'],
    look: FROM_THE_END,
    citations: [FIELD, WINDING],
  },
  {
    id: 'follow',
    span: [0, PERIOD],
    settings: staysIn('straight'),
    parts: ['stator-core', ...ROTOR],
    look: FROM_THE_END,
    citations: [SYNCHRONOUS, cite('mcmaster-traction-machines', 'p. 98 and 99')],
  },
  {
    id: 'resolver',
    span: [0, TURN],
    settings: staysIn('straight'),
    parts: ['resolver-rotor', 'resolver-stator', 'motor-shaft', 'rear-bearing'],
    look: { center: [-118, 0, 0], radius: 50, from: [-1, 0.35, 0.5] },
    citations: [INVERTER, cite('ornl-benchmarking-2013', 'slide 10')],
  },
  {
    id: 'one-ratio',
    span: [0, 2 * TURN],
    settings: staysIn('straight'),
    parts: [...ROTOR, ...REDUCTION],
    look: { center: [75, -20, -60], radius: 265, from: [0.5, 0.75, 1] },
    citations: [cite('mcmaster-traction-machines', 'p. 54'), GEARS, cite('ornl-benchmarking-2013', 'slide 10')],
  },
  {
    id: 'reduction',
    span: [0, 2 * TURN],
    settings: staysIn('straight'),
    parts: REDUCTION,
    look: { center: [195, AXLE_Y / 2, AXLE_Z / 2], radius: 170, from: [1, 0.35, 0.6] },
    citations: [TEETH, GEARS],
  },
  {
    id: 'bend',
    span: [0, 4 * TURN],
    settings: staysIn('bend'),
    parts: ['ring-gear', 'cross-pin', 'planet', 'left-side-gear', 'right-side-gear'],
    look: { center: [along.crossPin + 10, AXLE_Y, AXLE_Z], radius: 100, from: [-0.8, 0.5, -1] },
    citations: [cite('us-army-tm-9-8000', 'p. 29-1 and 29-2'), TEETH],
  },
  {
    id: 'braking',
    span: [0, TURN],
    settings: ['straight', 'braking'],
    parts: ['stator-core', ...ROTOR],
    look: FROM_THE_END,
    citations: [INVERTER, cite('nissan-leaf-first-responders-2012', 'p. 4')],
  },
  {
    id: 'cooling',
    span: [0, 2 * TURN],
    settings: staysIn('straight'),
    parts: ['stator-core'],
    flows: [{ tone: 'coolant', path: coolantWay, radius: 6, amountAt: () => 1 }],
    look: { center: [0, 20, 0], radius: 180, from: [0.7, 0.55, 1] },
    citations: [cite('ornl-benchmarking-2013', 'slides 10 and 11'), cite('nrel-thermal-2016', 'p. 3')],
  },
];
