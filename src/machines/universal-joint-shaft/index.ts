import { defineMachine } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { universalJointShaftCard } from './card.ts';
import { facts } from './facts.ts';
import { outputSpeed, propellerSpeed } from './motion.ts';
import { groups, parts } from './parts.ts';
import { pose } from './pose.ts';

export const universalJointShaft = defineMachine({
  ...universalJointShaftCard,
  summaryCitations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3'), cite('michaud-chailly-joints', 'p. 829')],
  principle: {
    text: {
      fr: 'Quand l’arbre d’entrée tourne à 1\u202f000\u00a0tr/min, l’arbre de transmission, incliné de 30°, passe de 866 à 1\u202f155\u00a0tr/min, deux fois par tour. Un second joint, au même angle, produit la variation inverse : l’arbre de sortie retrouve 1\u202f000\u00a0tr/min.',
      en: 'When the input shaft turns at 1,000 rpm, the propeller shaft, slanted by 30°, goes from 866 to 1,155 rpm, twice per turn. A second joint, at the same angle, produces the opposite variation: the output shaft is back at 1,000 rpm.',
    },
    citations: [cite('us-army-tm-9-8000', 'p. 28-2 and 28-3')],
  },
  limits: [
    {
      fr: 'Dans la langue courante, « changer un cardan » désigne souvent l’arbre d’une roue avant motrice. Ses joints sont d’un autre type, dits homocinétiques. Ils ne sont pas encore montrés ici.',
      en: 'When the front wheels of a car are driven, their shafts use another type of joint, called constant-velocity. It is not shown here yet.',
    },
    {
      fr: 'Le manuel décrit le principe, pas une voiture précise. Les dimensions des pièces sont donc estimées.',
      en: 'The manual describes the principle, not a given car. The dimensions of the parts are therefore estimated.',
    },
    {
      fr: 'Les vitesses affichées sont celles du manuel. La vue tourne beaucoup plus lentement.',
      en: 'The speeds shown are those of the manual. The view turns much more slowly.',
    },
  ],
  facts,
  tables: [],
  highlights: ['bend', 'inputSpeed', 'lowestSpeed', 'highestSpeed'],
  groups,
  parts,
  drive: { label: { fr: 'Angle de l’arbre d’entrée', en: 'Angle of the input shaft' }, cycle: 2 * Math.PI },
  gauges: [
    { name: parts['input-shaft'].name, unit: 'rpm', valueAt: () => facts.inputSpeed.value },
    { name: parts['propeller-shaft'].name, unit: 'rpm', valueAt: ({ driveAngle }) => propellerSpeed(driveAngle) },
    { name: parts['output-shaft'].name, unit: 'rpm', valueAt: ({ driveAngle }) => outputSpeed(driveAngle) },
  ],
  tilt: 0,
  pose,
});
