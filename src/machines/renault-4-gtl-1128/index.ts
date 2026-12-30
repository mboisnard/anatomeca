import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { renault4Gtl1128Card } from './card.ts';
import { cut } from './cut.ts';
import { facts, firing, lobeLift } from './facts.ts';
import { flows, sparks } from './gases.ts';
import { CYCLE } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';
import { strokes } from './strokes.ts';

export const renault4Gtl1128 = defineMachine({
  ...renault4Gtl1128Card,
  summaryCitations: [
    cite('renault-4-booklet', 'p. 20 and 22'),
    cite('fia-5313', 'group A, p. 1 to 4'),
    cite('motor-sport-small-engines', 'p. 22'),
  ],
  principleCitations: [cite('us-army-tm-9-8000', 'p. 2-2 to 2-5')],
  facts,
  tables: [firing, lobeLift],
  highlights: ['displacement', 'power', 'torque', 'bore', 'stroke', 'compressionRatio'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  phases: strokes,
  flows,
  flashes: sparks,
  cut,
  story,
  // It stands upright on the photos, and no document found gives its lean in the car
  tilt: 0,
  pose,
});
