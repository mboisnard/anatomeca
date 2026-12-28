import type { Phases, Placement } from '../../core/machine.ts';
import { strokeKinds, type Stroke } from '../../core/mechanisms/four-stroke.ts';
import { chamberHeight } from '../../core/mechanisms/slider-crank.ts';
import { cite } from '../../sources.ts';
import { facts } from './facts.ts';
import { bankOf, cylinderPosition, CYLINDERS, onBank } from './layout.ts';
import { CRANK, cylinderAngle, pistonPinHeight } from './motion.ts';
import { strokeOf } from './shut-off.ts';

const RADIUS = facts.bore.value / 2;

/** The gas between a piston and its head leans with the bank. */
function gasAt(cylinder: number, driveAngle: number): Placement {
  const crown = pistonPinHeight(cylinder, driveAngle) + facts.compressionHeight.value;
  const height = chamberHeight(CRANK, facts.compressionRatio.value, cylinderAngle(cylinder, driveAngle));
  return {
    ...onBank(bankOf(cylinder), [cylinderPosition(cylinder), crown, 0]),
    scale: [RADIUS, height, RADIUS],
  };
}

export const strokes: Phases<Stroke | 'sealed'> = {
  kinds: {
    ...strokeKinds,
    // The fuel only comes once the air is in the cylinder
    intake: { tone: 'air' },
    sealed: { tone: 'spent' },
  },
  citations: [
    cite('us-army-tm-9-8000', 'p. 2-4 and 2-7'),
    cite('audi-ssp-920493', 'p. 26, 27 and 81'),
  ],
  chambers: CYLINDERS.map((cylinder) => ({
    phaseAt: (state) => strokeOf(cylinder, state),
    fillAt: ({ driveAngle }) => gasAt(cylinder, driveAngle),
  })),
};
