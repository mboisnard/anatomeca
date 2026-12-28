import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { nissanLeafEm61Card } from './card.ts';
import { cut } from './cut.ts';
import { facts } from './facts.ts';
import { phases } from './field.ts';
import { CYCLE, selector } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pathAt } from './path.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';

export const nissanLeafEm61 = defineMachine({
  ...nissanLeafEm61Card,
  summaryCitations: [
    cite('ornl-benchmarking-2012', 'slides 21 to 23'),
    cite('ornl-benchmarking-2013', 'slide 10'),
  ],
  principleCitations: [
    cite('doe-electrical-science-4', 'module 12, p. 1 to 4, 12 and 13'),
    cite('ornl-gearing-2013', 'p. 10'),
  ],
  facts,
  tables: [],
  highlights: ['power', 'torque', 'topSpeed', 'totalRatio'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  selector,
  phases,
  cut,
  pathAt,
  story,
  tilt: 0,
  pose,
});
