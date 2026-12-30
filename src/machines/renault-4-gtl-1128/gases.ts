import { sparkAt } from '../../core/mechanisms/four-stroke.ts';
import type { Flash, Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import {
  cylinderPosition,
  CYLINDERS,
  HEAD_FACE,
  VALVE_FACE,
  valvePosition,
  VALVES,
  type ValveKind,
} from './layout.ts';
import { cylinderAngle, valveTrain } from './motion.ts';
import type { PartId } from './parts.ts';
import {
  AIR_FILTER,
  CARBURETTOR,
  EXHAUST_OUTLET,
  exhaustWay,
  inletWay,
  plugAxis,
  portCenter,
  portWay,
} from './passages.ts';

/** From the valve into its cylinder, under its open head. */
function intoCylinder(x: number, cylinder: number): Vector[] {
  const middle = cylinderPosition(cylinder);
  return [[x, VALVE_FACE[1] - 12, VALVE_FACE[0] + 4], [(x + middle) / 2, HEAD_FACE - 50, 0]];
}

/** Down through the carburettor, then by the pipe that two cylinders share. */
function mixturePath(cylinder: number): Vector[] {
  const { x, z, face } = CARBURETTOR;
  const pipe = inletWay(portCenter('inlet', cylinder).x).toReversed();
  const [[turn, runner] = [x, face]] = pipe;
  return [
    [x, face + 58, z],
    [x, face - 6, z],
    [x + turn / 4, runner + 1, z],
    ...pipe,
    ...portWay('inlet', cylinder).toReversed(),
    ...intoCylinder(valvePosition('inlet', cylinder), cylinder),
  ];
}

/** From its cylinder to its port, then by the pipe that all of them share. */
function burntPath(cylinder: number): Vector[] {
  const { at, towards } = EXHAUST_OUTLET;
  return [
    ...intoCylinder(valvePosition('exhaust', cylinder), cylinder).toReversed(),
    ...portWay('exhaust', cylinder),
    ...exhaustWay(portCenter('exhaust', cylinder).x),
    at,
    [at[0] + 70 * towards[0], at[1], at[2] + 70 * towards[2]],
  ];
}

/** A share of the lift that opens a valve entirely. */
function opening(kind: ValveKind, cylinder: number, driveAngle: number): number {
  return Math.min(1, valveTrain(kind, cylinder, driveAngle).lift / facts.valveLift.value);
}

/** What the four cylinders draw through the filter. */
const air: Flow<PartId> = {
  tone: 'air',
  path: [
    [CARBURETTOR.x - AIR_FILTER.radius - AIR_FILTER.spout - 50, CARBURETTOR.top + AIR_FILTER.mouth, CARBURETTOR.z],
    [CARBURETTOR.x - 60, CARBURETTOR.top + AIR_FILTER.mouth, CARBURETTOR.z],
    [CARBURETTOR.x - 8, CARBURETTOR.top + AIR_FILTER.mouth - 6, CARBURETTOR.z],
    [CARBURETTOR.x, CARBURETTOR.top, CARBURETTOR.z],
    [CARBURETTOR.x, CARBURETTOR.face + 58, CARBURETTOR.z],
  ],
  radius: 11,
  amountAt: ({ driveAngle }) => Math.max(...CYLINDERS.map((cylinder) => opening('inlet', cylinder, driveAngle))),
};

/** The mixture on its way in and the burnt gases on their way out, as long as their valve is open. */
const gases = VALVES.map(({ kind, cylinder }): Flow<PartId> => ({
  tone: kind === 'inlet' ? 'fresh' : 'spent',
  path: kind === 'inlet' ? mixturePath(cylinder) : burntPath(cylinder),
  radius: 9,
  amountAt: ({ driveAngle }) => opening(kind, cylinder, driveAngle),
}));

export const flows: readonly Flow<PartId>[] = [air, ...gases];

export const sparks: readonly Flash[] = CYLINDERS.map((cylinder) => ({
  position: [cylinderPosition(cylinder), plugAxis.position[1], plugAxis.position[2]],
  radius: 26,
  brightnessAt: ({ driveAngle }) => sparkAt(cylinderAngle(cylinder, driveAngle)),
}));
