import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { audiA8CxyaCard } from './card.ts';
import { cut } from './cut.ts';
import { facts, firing, firingOnFour, sharedJournals } from './facts.ts';
import { flows, sparks } from './gases.ts';
import { CYCLE } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { selector } from './shut-off.ts';
import { story } from './story.ts';
import { strokes } from './strokes.ts';

export const audiA8Cxya = defineMachine({
  ...audiA8CxyaCard,
  summaryCitations: [cite('audi-ssp-920493', 'p. 5 to 7, 26 and 74')],
  principleCitations: [cite('us-army-tm-9-8000', 'p. 2-2 to 2-5'), cite('audi-ssp-920493', 'p. 26, 73 and 81')],
  facts,
  tables: [firing, firingOnFour, sharedJournals],
  highlights: ['displacement', 'power', 'torque', 'chargePressure', 'compressionRatio', 'engineMass'],
  groups,
  parts,
  drive: { cycle: CYCLE },
  selector,
  phases: strokes,
  flows,
  flashes: sparks,
  cut,
  story,
  // Upright: both banks lean as much
  tilt: 0,
  pose,
});
