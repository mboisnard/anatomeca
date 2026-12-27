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
  kinds: {
    intake: { tone: 'fresh' },
    compression: { tone: 'squeezed' },
    power: { tone: 'burning', drives: true },
    exhaust: { tone: 'spent' },
  },
  citations: [cite('us-army-tm-9-8000', 'p. 2-4, 2-7, 2-18 and 3-18')],
  chambers: CYLINDERS.map((cylinder) => ({
    phaseAt: ({ driveAngle }) => strokeAt(cylinder, driveAngle),
    fillAt: ({ driveAngle }) => gasAt(cylinder, driveAngle),
  })),
};
