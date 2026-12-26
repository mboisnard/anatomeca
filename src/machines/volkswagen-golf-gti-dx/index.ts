import { toRadians } from '../../core/angle.ts';
import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { exhaustLift, facts, firing, inletLift } from './facts.ts';
import { CYCLE } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';
import { strokes } from './strokes.ts';

export const volkswagenGolfGtiDx = defineMachine({
  id: 'volkswagen-golf-gti-dx',
  name: { fr: 'Moteur de la Golf I GTI 1.8', en: 'Golf I GTI 1.8 engine' },
  period: '1982–1983',
  summary: {
    text: {
      fr: 'Le quatre cylindres Volkswagen, code moteur DX. Assez ancien pour que presque tout y soit mécanique, assez documenté pour être montré juste.',
      en: 'The Volkswagen four-cylinder, engine code DX. Old enough for almost everything in it to be mechanical, documented enough to be shown right.',
    },
    citations: [cite('vw-newsroom-golf-1-gti-vehicle', 'Golf I 1.8 GTI'), cite('vw-golf-manual', 'engine codes')],
  },
  principle: {
    text: {
      fr: 'Chaque cylindre répète quatre temps en deux tours de vilebrequin : il aspire le mélange, le comprime, l’enflamme, puis chasse les gaz brûlés. Seul le troisième pousse le piston.',
      en: 'Each cylinder repeats four strokes over two turns of the crankshaft: it draws the mixture in, compresses it, burns it, then pushes the burnt gases out. Only the third one pushes the piston.',
    },
    citations: [cite('us-army-tm-9-8000', 'p. 2-2 to 2-5')],
  },
  limits: [
    {
      fr: 'L’injection, l’échappement, l’allumeur, la pompe à eau, la pompe à huile et l’alternateur ne sont pas encore dessinés.',
      en: 'The injection, the exhaust, the distributor, the coolant pump, the oil pump and the alternator are not drawn yet.',
    },
    {
      fr: 'Le contour des grandes pièces extérieures est lu sur des photos. Celui de beaucoup d’autres pièces est estimé. Une valeur marquée « Estimé » n’est pas prouvée pour ce moteur, et dit pourquoi.',
      en: 'The outline of the large outer parts is read on photos. That of many other parts is estimated. A value marked Estimated is not proven for this engine, and says why.',
    },
  ],
  facts,
  tables: [firing, inletLift, exhaustLift],
  highlights: ['displacement', 'power', 'torque', 'bore', 'stroke', 'compressionRatio'],
  groups,
  parts,
  drive: { label: { fr: 'Angle du vilebrequin', en: 'Crankshaft angle' }, cycle: CYCLE },
  phases: strokes,
  tilt: toRadians(facts.tilt.value),
  pose,
});
