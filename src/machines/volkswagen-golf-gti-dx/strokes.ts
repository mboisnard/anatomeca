import type { Phases, Placement } from '../../core/machine.ts';
import { cite } from '../../sources.ts';
import { facts } from './facts.ts';
import { cylinderPosition, CYLINDERS } from './layout.ts';
import { cylinderAngle, pistonPinHeight } from './motion.ts';

/** In the order in which a cylinder goes through them, from the moment it fires. */
const ORDER = ['power', 'exhaust', 'intake', 'compression'] as const;
type Stroke = (typeof ORDER)[number];

/** A stroke lasts half a turn of the crankshaft, from one end of the travel of the piston to the other. */
export function strokeAt(cylinder: number, driveAngle: number): Stroke {
  const halfTurns = Math.floor(cylinderAngle(cylinder, driveAngle) / Math.PI);
  return ORDER[((halfTurns % ORDER.length) + ORDER.length) % ORDER.length] ?? 'power';
}

const RADIUS = facts.bore.value / 2;
const TOP_OF_TRAVEL = facts.stroke.value / 2 + facts.rodLength.value + facts.compressionHeight.value;
/** Above the piston at the top of its travel: the compression ratio gives this volume, drawn here as a flat disc. */
const SQUEEZED_HEIGHT = facts.stroke.value / (facts.compressionRatio.value - 1);

/** The gas between a piston and the cylinder head. */
function gasAt(cylinder: number, driveAngle: number): Placement {
  const crown = pistonPinHeight(cylinder, driveAngle) + facts.compressionHeight.value;
  const ceiling = TOP_OF_TRAVEL + SQUEEZED_HEIGHT;
  return { position: [cylinderPosition(cylinder), crown, 0], scale: [RADIUS, ceiling - crown, RADIUS] };
}

export const strokes: Phases<Stroke> = {
  label: { fr: 'Les quatre temps', en: 'The four strokes' },
  kinds: {
    intake: {
      name: { fr: 'Admission', en: 'Intake' },
      tone: 'fresh',
      text: {
        fr: 'Le piston descend, soupape d’admission ouverte, et aspire le mélange d’air et d’essence.',
        en: 'The piston goes down with the inlet valve open, and draws in the mixture of air and fuel.',
      },
    },
    compression: {
      name: { fr: 'Compression', en: 'Compression' },
      tone: 'squeezed',
      text: {
        fr: 'Les deux soupapes sont fermées. Le piston remonte et comprime le mélange.',
        en: 'Both valves are closed. The piston goes back up and compresses the mixture.',
      },
    },
    power: {
      name: { fr: 'Combustion', en: 'Power' },
      tone: 'burning',
      text: {
        fr: 'Le mélange brûle, se dilate et repousse le piston vers le bas. C’est le seul temps qui fournit un travail.',
        en: 'The mixture burns, expands and drives the piston down. It is the only stroke that delivers work.',
      },
      drives: true,
    },
    exhaust: {
      name: { fr: 'Échappement', en: 'Exhaust' },
      tone: 'spent',
      text: {
        fr: 'La soupape d’échappement est ouverte. Le piston remonte et chasse les gaz brûlés.',
        en: 'The exhaust valve is open. The piston goes back up and pushes the burnt gases out.',
      },
    },
  },
  citations: [cite('us-army-tm-9-8000', 'p. 2-4, 2-7, 2-18 and 3-18')],
  note: {
    fr: 'Les pistons 1 et 4 montent ensemble, comme les 2 et 3, mais ils ne s’allument jamais ensemble : quand l’un brûle son mélange, l’autre aspire le sien. Une combustion démarre ainsi à chaque demi-tour, dans l’ordre 1-3-4-2. Le cylindre 1 est du côté de la courroie. Les temps changent ici quand le piston est tout en haut ou tout en bas. En réalité, les soupapes s’ouvrent avant et se ferment après, comme le montre leur fiche.',
    en: 'Pistons 1 and 4 rise together, and so do 2 and 3, but they never fire together: while one burns its mixture, the other draws its own in. So a combustion starts every half turn, in the order 1-3-4-2. Cylinder 1 is on the side of the belt. The strokes change here when the piston is at the very top or bottom. The valves really open before and close after, as their sheets show.',
  },
  chambers: CYLINDERS.map((cylinder) => ({
    name: { fr: `Cylindre ${cylinder}`, en: `Cylinder ${cylinder}` },
    phaseAt: ({ driveAngle }) => strokeAt(cylinder, driveAngle),
    fillAt: ({ driveAngle }) => gasAt(cylinder, driveAngle),
  })),
};
