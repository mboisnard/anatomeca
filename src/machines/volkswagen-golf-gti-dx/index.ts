import { toRadians } from '../../core/angle.ts';
import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { volkswagenGolfGtiDxCard } from './card.ts';
import { exhaustLift, facts, firing, inletLift } from './facts.ts';
import { CYCLE } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { strokes } from './strokes.ts';

export const volkswagenGolfGtiDx = defineMachine({
  ...volkswagenGolfGtiDxCard,
  summaryCitations: [cite('vw-newsroom-golf-1-gti-vehicle', 'Golf I 1.8 GTI'), cite('vw-golf-manual', 'engine codes')],
  principleCitations: [cite('us-army-tm-9-8000', 'p. 2-2 to 2-5')],
  facts,
  tables: [firing, inletLift, exhaustLift],
  highlights: ['displacement', 'power', 'torque', 'bore', 'stroke', 'compressionRatio'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  phases: strokes,
  tilt: toRadians(facts.tilt.value),
  pose,
});
