import { sparkAt } from '../../core/mechanisms/four-stroke.ts';
import type { Flash, Flow } from '../../core/story.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import {
  bankOf,
  cylinderPosition,
  CYLINDERS,
  headFace,
  inBank,
  sparkPlugPlacement,
  tipDepth,
  VALVE_KINDS,
  valvePoint,
  valvesOf,
  type Valve,
  type ValveKind,
} from './layout.ts';
import { cylinderAngle, valveLift } from './motion.ts';
import { COLLECTORS, exhaustTube, intakePipe, PLENUM, portCenter, portFace, THROTTLE } from './passages.ts';

const VALVE_LENGTH = { inlet: facts.inletValveLength.value, exhaust: facts.exhaustValveLength.value };

/** From the face of the head down past one valve, and into the cylinder: the port of a cylinder feeds both. */
function portPath(valve: Valve): Vector[] {
  const { kind, cylinder, side } = valve;
  const middle = cylinderPosition(cylinder);
  const aside = side * portFace(kind).along;
  function inPort(distance: number): Vector {
    const [x, y, z] = portCenter(kind, cylinder, distance);
    return [x + aside, y, z];
  }
  const seat = tipDepth + VALVE_LENGTH[kind];
  const [x, y, z] = valvePoint(valve, seat - 9);
  return [
    inPort(0),
    inPort(-16),
    valvePoint(valve, seat - 24),
    [x, y, z],
    inBank(bankOf(cylinder), [(x + middle) / 2, headFace - 34, 0]),
  ];
}

function gasPath(valve: Valve): Vector[] {
  const inwards = portPath(valve);
  if (valve.kind === 'inlet') return inwards;
  const { meet, outlet } = COLLECTORS[bankOf(valve.cylinder)];
  return [...inwards.reverse(), ...exhaustTube(valve.cylinder).slice(1), meet, outlet];
}

/** From behind the throttle plate, across the chamber, then down the pipe of this cylinder. */
function airPath(cylinder: number): Vector[] {
  const [first, ...rest] = intakePipe(cylinder);
  const [x, , z] = first ?? [0, 0, 0];
  const middle = (PLENUM.bottom + PLENUM.top) / 2;
  return [
    [THROTTLE.x, THROTTLE.y, THROTTLE.plate + 18],
    [x / 3, middle, -PLENUM.half.across / 2],
    [x, middle, z],
    ...rest,
  ];
}

function amountOf(kind: ValveKind, cylinder: number): Flow['amountAt'] {
  return ({ driveAngle }) => valveLift(kind, cylinder, driveAngle) / facts.valveLift.value;
}

const air = CYLINDERS.map((cylinder): Flow => ({
  tone: 'air',
  path: airPath(cylinder),
  radius: 13,
  amountAt: amountOf('inlet', cylinder),
}));

/** The mixture on its way in and the burnt gases on their way out, as long as their valve is open. */
const gases = VALVE_KINDS.flatMap((kind) => valvesOf(kind).map((valve): Flow => ({
  tone: kind === 'inlet' ? 'fresh' : 'spent',
  path: gasPath(valve),
  radius: 8,
  amountAt: amountOf(kind, valve.cylinder),
})));

export const flows: readonly Flow[] = [...air, ...gases];

export const sparks: readonly Flash[] = CYLINDERS.map((cylinder) => ({
  position: sparkPlugPlacement(cylinder).position,
  radius: 26,
  brightnessAt: ({ driveAngle }) => sparkAt(cylinderAngle(cylinder, driveAngle)),
}));
