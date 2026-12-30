import { sparkAt } from '../../core/mechanisms/four-stroke.ts';
import type { Flash, Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import { bankOf, CYLINDERS, cylinderPosition, inBank, localEnd, sideOf, type ValveKind } from './layout.ts';
import { cylinderAngle, valveTrain } from './motion.ts';
import { exhaustPipe, intakePipe, intakeStub, port, tailPipe } from './passages.ts';
import { CARBURETTOR, MUFFLER, PLUG } from './stations.ts';

/** In front of the crown of a piston, once it has reached the end of its cylinder. */
function chamberOf(cylinder: number): Vector {
  return [cylinderPosition(cylinder), 0, sideOf(bankOf(cylinder)) * 219];
}

/** Down through the carburettor, along the steel pipe to one side, then down to the head. */
function mixturePath(cylinder: number): Vector[] {
  const side = sideOf(bankOf(cylinder));
  const { x, z, mouth } = CARBURETTOR;
  return [
    [x, mouth + 40, z],
    [x, mouth - 20, z],
    ...intakePipe(side),
    ...intakeStub(cylinder).slice(1),
    ...port('inlet', cylinder).slice(1),
    chamberOf(cylinder),
  ];
}

/** Out of the head, through the silencer, and out behind the car. */
function burntPath(cylinder: number): Vector[] {
  const side = sideOf(bankOf(cylinder));
  return [
    chamberOf(cylinder),
    ...port('exhaust', cylinder).slice(1).reverse(),
    ...exhaustPipe(cylinder),
    [MUFFLER.x, MUFFLER.y, 140 * side],
    ...tailPipe(side),
  ];
}

const OPEN = { inlet: facts.inletLift.value, exhaust: facts.exhaustLift.value };

function amountOf(kind: ValveKind, cylinder: number): Flow['amountAt'] {
  return ({ driveAngle }) => Math.max(0, valveTrain(kind, cylinder, driveAngle).lift / OPEN[kind]);
}

/** The mixture on its way in and the burnt gases on their way out, as long as their valve is open. */
export const flows: readonly Flow[] = CYLINDERS.flatMap((cylinder): Flow[] => [
  { tone: 'fresh', path: mixturePath(cylinder), radius: 9, amountAt: amountOf('inlet', cylinder) },
  { tone: 'spent', path: burntPath(cylinder), radius: 10, amountAt: amountOf('exhaust', cylinder) },
]);

export const sparks: readonly Flash[] = CYLINDERS.map((cylinder) => ({
  position: inBank(bankOf(cylinder), [localEnd(cylinder) * PLUG.x, PLUG.y - 2, PLUG.z - 2]),
  radius: 26,
  brightnessAt: ({ driveAngle }) => sparkAt(cylinderAngle(cylinder, driveAngle)),
}));
