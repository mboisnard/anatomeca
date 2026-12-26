import type { Phases } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { CYLINDERS } from './layout.ts';
import { cylinderAngle } from './motion.ts';

/** In the order in which a cylinder goes through them, from the moment it fires. */
const ORDER = ['power', 'exhaust', 'intake', 'compression'] as const;
type Stroke = (typeof ORDER)[number];

/** A stroke lasts half a turn of the crankshaft, from one end of the travel of the piston to the other. */
export function strokeAt(cylinder: number, driveAngle: number): Stroke {
  const halfTurns = Math.floor(cylinderAngle(cylinder, driveAngle) / Math.PI);
  return ORDER[((halfTurns % ORDER.length) + ORDER.length) % ORDER.length] ?? 'power';
}

export const strokes: Phases<Stroke> = {
  label: { fr: 'Les quatre temps', en: 'The four strokes' },
  kinds: {
    intake: {
      name: { fr: 'Admission', en: 'Intake' },
      text: {
        fr: 'Le piston descend, soupape d’admission ouverte, et aspire le mélange d’air et d’essence.',
        en: 'The piston goes down with the inlet valve open, and draws in the mixture of air and fuel.',
      },
    },
    compression: {
      name: { fr: 'Compression', en: 'Compression' },
      text: {
        fr: 'Les deux soupapes sont fermées. Le piston remonte et comprime le mélange.',
        en: 'Both valves are closed. The piston goes back up and compresses the mixture.',
      },
    },
    power: {
      name: { fr: 'Combustion', en: 'Power' },
      text: {
        fr: 'Le mélange brûle, se dilate et repousse le piston vers le bas. C’est le seul temps qui fournit un travail.',
        en: 'The mixture burns, expands and drives the piston down. It is the only stroke that delivers work.',
      },
      drives: true,
    },
    exhaust: {
      name: { fr: 'Échappement', en: 'Exhaust' },
      text: {
        fr: 'La soupape d’échappement est ouverte. Le piston remonte et chasse les gaz brûlés.',
        en: 'The exhaust valve is open. The piston goes back up and pushes the burnt gases out.',
      },
    },
  },
  citations: [cite('us-army-tm-9-8000', 'p. 2-4 and 2-7')],
  note: {
    fr: 'Le cylindre 1 est du côté de la courroie. Les temps changent ici quand le piston est tout en haut ou tout en bas. En réalité, les soupapes s’ouvrent avant et se ferment après, comme le montre leur fiche.',
    en: 'Cylinder 1 is on the side of the belt. The strokes change here when the piston is at the very top or bottom. The valves really open before and close after, as their sheets show.',
  },
  chambers: CYLINDERS.map((cylinder) => ({
    name: { fr: `Cylindre ${cylinder}`, en: `Cylinder ${cylinder}` },
    phaseAt: ({ driveAngle }) => strokeAt(cylinder, driveAngle),
  })),
};
