import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { ferrari308QuattrovalvoleCard } from './card.ts';
import { cut } from './cut.ts';
import { facts, firing, sharedJournals } from './facts.ts';
import { flows, sparks } from './gases.ts';
import { CYCLE } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';
import { strokes } from './strokes.ts';

export const ferrari308Quattrovalvole = defineMachine({
  ...ferrari308QuattrovalvoleCard,
  summaryCitations: [cite('fia-b-241', 'p. 2 to 5'), cite('ferrari-308-qv-workshop-manual', 'p. B1 and B2')],
  principleCitations: [cite('us-army-tm-9-8000', 'p. 2-2 to 2-5'), cite('ferrari-308-qv-us-manual', 'p. 14 and 71')],
  facts,
  tables: [firing, sharedJournals],
  highlights: ['displacement', 'power', 'torque', 'bore', 'stroke', 'compressionRatio'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  phases: strokes,
  flows,
  flashes: sparks,
  cut,
  story,
  // Upright on every drawing: both banks lean as much
  tilt: 0,
  pose,
});
