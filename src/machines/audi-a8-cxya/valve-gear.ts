import { toRadians } from '../../core/angle.ts';
import type { Placement } from '../../core/machine.ts';
import { rockerAngle, type RockerPoint, type RollerRocker } from '../../core/mechanisms/roller-rocker.ts';
import type { MachineState } from '../../core/state.ts';
import type { Vector } from '../../core/vector.ts';
import { facts } from './facts.ts';
import {
  alongStem,
  bankOf,
  besideStem,
  camshaftAxis,
  CYLINDERS,
  cylinderPosition,
  stemSide,
  valveLean,
  valvePosition,
  type Valve,
  VALVE_KINDS,
  type ValveKind,
} from './layout.ts';
import { camshaftAngle, cylinderAngle } from './motion.ts';
import { camSlide, LOBES, pinReach, SHUT_OFF, valveLift } from './shut-off.ts';

/**
 * Between a camshaft and its valves. The figure of p. 21 of the course gives the parts and the order in which they
 * stand across the bank: the support, the roller under the cam, then the valve. It gives no size.
 */
const [BASE, ROLLER] = [facts.camBaseDiameter.value / 2, facts.rollerDiameter.value / 2];
/** From the tip of a shut valve: along the stem, then towards the outside. The same for all the valves. */
const CAM: RockerPoint = [32, -12];
const ROLLER_ACROSS = -17;
const SUPPORT_ALONG = 2;
export const PAD_RADIUS = 9;

export const rocker: RollerRocker = {
  support: [SUPPORT_ALONG, -facts.rockerLength.value],
  roller: [CAM[0] - Math.sqrt((BASE + ROLLER) ** 2 - (ROLLER_ACROSS - CAM[1]) ** 2), ROLLER_ACROSS],
  rollerRadius: ROLLER,
  pad: [PAD_RADIUS, 0],
  cam: CAM,
};

/** From the tip of a valve down to the top of its spring, then to the seat of this spring in the head. */
export const springTop = 8.5;
export const springSeat = springTop + facts.valveSpringLength.value;

/** A point given from the tip of a shut valve, on an upright bank. */
export function fromTip(kind: ValveKind, along: number, across = 0): readonly [up: number, out: number] {
  return besideStem(kind, along - CAM[0], across - CAM[1]);
}

/** Leans along its stem what is drawn from a point beside it. */
function beside(valve: Valve, [along, across]: RockerPoint, turned = 0): Placement {
  const { kind, cylinder } = valve;
  return alongStem(kind, bankOf(cylinder), [valvePosition(valve), ...fromTip(kind, along, across)], turned);
}

/** Drawn from the tip of its stem. */
export function openedValve(valve: Valve, state: MachineState): Placement {
  return beside(valve, [-valveLift(valve.kind, valve.cylinder, state), 0]);
}

/** Drawn from its support. */
export function rockerPlacement(valve: Valve, state: MachineState): Placement {
  return beside(valve, rocker.support, rockerAngle(rocker, valveLift(valve.kind, valve.cylinder, state)));
}

export function supportPlacement(valve: Valve): Placement {
  return beside(valve, rocker.support);
}

/** Drawn from its seat in the head. */
export function squeezedSpring(valve: Valve, state: MachineState): Placement {
  const { value: length } = facts.valveSpringLength;
  return {
    ...beside(valve, [-springSeat, 0]),
    scale: [1, (length - valveLift(valve.kind, valve.cylinder, state)) / length, 1],
  };
}

/**
 * The pair of cams of a cylinder, drawn with its lobes at their highest. It slides one way on half of the camshafts and
 * the other way on the others, that carry the same piece turned round.
 */
export function camsPlacement(kind: ValveKind, cylinder: number, state: MachineState): Placement {
  const bank = bankOf(cylinder);
  const side = stemSide(kind, bank);
  const slid = side * camSlide(kind, cylinder, state) * facts.camSlideDistance.value;
  const turned = camshaftAngle(cylinderAngle(cylinder, state.driveAngle) - LOBES[kind].peak);
  return alongStem(kind, bank, [cylinderPosition(cylinder) + slid, ...camshaftAxis(kind)], side * turned);
}

/** What pushes the cams aside: two pins above each of these pairs of cams, one for each way. */
export const SLIDING = VALVE_KINDS.flatMap((kind) => SHUT_OFF.map((cylinder) => ({ kind, cylinder })));
export const FIXED = VALVE_KINDS.flatMap((kind) => (
  CYLINDERS.filter((cylinder) => !SHUT_OFF.includes(cylinder)).map((cylinder) => ({ kind, cylinder }))));

/** They come from above: the stems of the valves lean by about this much. The same angle on all four camshafts. */
export const ACTUATOR_LEAN = toRadians(facts.inletValveLean.value);
/** In millimetres from the axis of the camshaft: the tip of a pin in its groove, then out of it. */
export const PIN = { radius: 1.6, inside: 15.6, outside: 20.4, length: 24 };

/** Drawn upright from the axis of the camshaft, that it stands above. */
export function actuatorPlacement(kind: ValveKind, cylinder: number): Placement {
  return alongStem(kind, bankOf(cylinder), [cylinderPosition(cylinder), ...camshaftAxis(kind)], -ACTUATOR_LEAN);
}

/** Each pin where it stands, drawn from its tip. The first of a pair pushes the cams aside, the other one back. */
export function pinPlacements(kind: ValveKind, cylinder: number, state: MachineState): Placement[] {
  const bank = bankOf(cylinder);
  const reach = pinReach(kind, cylinder, state);
  const apart = (stemSide(kind, bank) * facts.camSlideDistance.value) / 2;
  return ([[apart, reach.aside], [-apart, reach.back]] as const).map(([along, reached]) => {
    const height = PIN.outside + (PIN.inside - PIN.outside) * reached;
    const [up, out] = camshaftAxis(kind);
    const lean = valveLean(kind) - Math.sign(valveLean(kind)) * ACTUATOR_LEAN;
    const tip: Vector = [
      cylinderPosition(cylinder) + along,
      up + height * Math.cos(lean),
      out + height * Math.sin(lean),
    ];
    return alongStem(kind, bank, tip, -ACTUATOR_LEAN);
  });
}
