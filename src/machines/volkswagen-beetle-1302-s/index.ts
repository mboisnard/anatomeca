import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { volkswagenBeetle1302SCard } from './card.ts';
import { cut } from './cut.ts';
import { facingCylinders, facts, firing } from './facts.ts';
import { flows, sparks } from './gases.ts';
import { CYCLE } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { story } from './story.ts';
import { strokes } from './strokes.ts';

export const volkswagenBeetle1302S = defineMachine({
  ...volkswagenBeetle1302SCard,
  summaryCitations: [cite('fia-5364', 'p. 1 and 8'), cite('us-army-tm-e9-803', 'p. 62 and 87')],
  principleCitations: [
    cite('us-army-tm-9-8000', 'p. 2-2 to 2-5'),
    cite('us-army-tm-e9-803', 'p. 62 and 87'),
    cite('bios-998', 'p. 14'),
  ],
  facts,
  tables: [firing, facingCylinders],
  highlights: ['displacement', 'power', 'torque', 'bore', 'stroke', 'compressionRatio'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  phases: strokes,
  flows,
  flashes: sparks,
  cut,
  story,
  // The cylinders lie flat in the car
  tilt: 0,
  pose,
});
