import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { gmThm400CucvCard } from './card.ts';
import { cut } from './cut.ts';
import { facts } from './facts.ts';
import { CYCLE, selector } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pathAt } from './path.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';

export const gmThm400Cucv = defineMachine({
  ...gmThm400CucvCard,
  summaryCitations: [cite('us-army-tm-9-2320-289-20', 'p. 1-9 and 1-12')],
  principleCitations: [cite('us-patent-3321056', 'col. 5 and 6'), cite('us-army-tm-9-8000', 'p. 23-8 to 23-11')],
  facts,
  tables: [],
  highlights: ['firstRatio', 'secondRatio', 'reverseRatio'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  selector,
  cut,
  pathAt,
  story,
  tilt: 0,
  pose,
});
