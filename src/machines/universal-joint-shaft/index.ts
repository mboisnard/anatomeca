import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { universalJointShaftCard } from './card.ts';
import { cut } from './cut.ts';
import { facts } from './facts.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';

export const universalJointShaft = defineMachine({
  ...universalJointShaftCard,
  summaryCitations: [
    cite('us-army-tm-9-8000', 'p. 28-2, 28-3 and 28-5'),
    cite('michaud-chailly-joints', 'p. 829'),
    cite('ntn-snr-cvj', 'p. 3'),
  ],
  principleCitations: [
    cite('us-army-tm-9-8000', 'p. 28-2, 28-3 and 28-5'),
    cite('larousse-cardan', 'cardan'),
    cite('ntn-snr-cvj', 'p. 3'),
  ],
  facts,
  tables: [],
  highlights: ['bend', 'inputSpeed', 'lowestSpeed', 'highestSpeed'],
  groups,
  parts,
  drive: { cycle: 2 * Math.PI },
  cut,
  story,
  tilt: 0,
  pose,
});
