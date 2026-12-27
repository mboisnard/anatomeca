import type { Phases, Placement } from '../../core/machine.ts';
import { strokeAt as strokeOf, strokeKinds, type Stroke } from '../../core/mechanisms/four-stroke.ts';
import { chamberHeight } from '../../core/mechanisms/slider-crank.ts';
import { cite } from '../../sources.ts';
import { facts } from './facts.ts';
import { cylinderPosition, CYLINDERS } from './layout.ts';
import { CRANK, cylinderAngle, pistonPinHeight } from './motion.ts';

export function strokeAt(cylinder: number, driveAngle: number): Stroke {
  return strokeOf(cylinderAngle(cylinder, driveAngle));
}

const RADIUS = facts.bore.value / 2;

/** The gas between a piston and the cylinder head, drawn as a flat disc when the piston is at the top. */
function gasAt(cylinder: number, driveAngle: number): Placement {
  const crown = pistonPinHeight(cylinder, driveAngle) + facts.compressionHeight.value;
  const height = chamberHeight(CRANK, facts.compressionRatio.value, cylinderAngle(cylinder, driveAngle));
  return { position: [cylinderPosition(cylinder), crown, 0], scale: [RADIUS, height, RADIUS] };
}

export const strokes: Phases<Stroke> = {
  kinds: strokeKinds,
  citations: [cite('us-army-tm-9-8000', 'p. 2-4, 2-7, 2-18 and 3-18')],
  chambers: CYLINDERS.map((cylinder) => ({
    phaseAt: ({ driveAngle }) => strokeAt(cylinder, driveAngle),
    fillAt: ({ driveAngle }) => gasAt(cylinder, driveAngle),
  })),
};
