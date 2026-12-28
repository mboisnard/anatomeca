import type { Phases, Placement } from '../../core/machine.ts';
import { strokeAt, strokeKinds, type Stroke } from '../../core/mechanisms/four-stroke.ts';
import { chamberHeight } from '../../core/mechanisms/slider-crank.ts';
import { cite } from '../../sources.ts';
import { facts } from './facts.ts';
import { bankLean, bankOf, cylinderPosition, CYLINDERS, inBank } from './layout.ts';
import { CRANK, cylinderAngle, pistonPinHeight } from './motion.ts';

const RADIUS = facts.bore.value / 2;

/** The gas between a piston and its head leans with the bank. */
function gasAt(cylinder: number, driveAngle: number): Placement {
  const bank = bankOf(cylinder);
  const crown = pistonPinHeight(cylinder, driveAngle) + facts.compressionHeight.value;
  const height = chamberHeight(CRANK, facts.compressionRatio.value, cylinderAngle(cylinder, driveAngle));
  return {
    position: inBank(bank, [cylinderPosition(cylinder), crown, 0]),
    rotation: { axis: [1, 0, 0], angle: bankLean(bank) },
    scale: [RADIUS, height, RADIUS],
  };
}

export const strokes: Phases<Stroke> = {
  kinds: strokeKinds,
  citations: [
    cite('us-army-tm-9-8000', 'p. 2-4, 2-7, 2-18 and 3-18'),
    cite('ferrari-308-qv-us-manual', 'p. 14 and 71'),
  ],
  chambers: CYLINDERS.map((cylinder) => ({
    phaseAt: ({ driveAngle }) => strokeAt(cylinderAngle(cylinder, driveAngle)),
    fillAt: ({ driveAngle }) => gasAt(cylinder, driveAngle),
  })),
};
