import type { MachineCard } from '../../core/machine.ts';

export const universalJointShaftCard: MachineCard = {
  id: 'universal-joint-shaft',
  name: { fr: 'Arbre à deux joints de cardan', en: 'Shaft with two universal joints' },
  summary: {
    fr: 'Deux joints de cardan transmettent la rotation entre des arbres qui ne sont pas alignés. Le premier rend la vitesse irrégulière, le second la corrige.',
    en: 'Two universal joints pass the rotation between shafts that are not in line. The first one makes the speed uneven, the second one corrects it.',
  },
};
