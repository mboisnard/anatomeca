import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { renaultTwingoJh1Card } from './card.ts';
import { cut } from './cut.ts';
import { facts } from './facts.ts';
import { CYCLE, selector } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pathAt } from './path.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';

export const renaultTwingoJh1 = defineMachine({
  ...renaultTwingoJh1Card,
  summaryCitations: [cite('renault-jh-manual', 'p. 21-1 and 21-4')],
  principleCitations: [cite('us-army-tm-9-8000', 'p. 22-6'), cite('renault-jh-manual', 'p. 21-4')],
  facts,
  tables: [],
  highlights: ['firstRatio', 'fifthRatio', 'finalRatio'],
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
