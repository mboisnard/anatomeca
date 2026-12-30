import type { Phases, Placement } from '../../core/machine.ts';
import { leanToBank } from '../../core/mechanisms/bank.ts';
import { strokeAt, strokeKinds, type Stroke } from '../../core/mechanisms/four-stroke.ts';
import { chamberHeight } from '../../core/mechanisms/slider-crank.ts';
import { cite } from '../../sources.ts';
import { facts } from './facts.ts';
import { bankLean, bankOf, cylinderPosition, CYLINDERS } from './layout.ts';
import { CRANK, cylinderAngle, pistonPinDistance } from './motion.ts';

const RADIUS = facts.bore.value / 2;

/** The gas between a piston and its head lies flat with its cylinder. */
function gasAt(cylinder: number, driveAngle: number): Placement {
  const crown = pistonPinDistance(cylinder, driveAngle) + facts.pistonPinToCrown.value;
  const height = chamberHeight(CRANK, facts.compressionRatio.value, cylinderAngle(cylinder, driveAngle));
  return {
    ...leanToBank(bankLean(bankOf(cylinder)), { position: [cylinderPosition(cylinder), crown, 0] }),
    scale: [RADIUS, height, RADIUS],
  };
}

export const strokes: Phases<Stroke> = {
  kinds: strokeKinds,
  citations: [
    cite('us-army-tm-9-8000', 'p. 2-4, 2-7 and 2-18'),
    cite('us-army-tm-e9-803', 'p. 62'),
    cite('bios-998', 'p. 14'),
  ],
  chambers: CYLINDERS.map((cylinder) => ({
    phaseAt: ({ driveAngle }) => strokeAt(cylinderAngle(cylinder, driveAngle)),
    fillAt: ({ driveAngle }) => gasAt(cylinder, driveAngle),
  })),
};
